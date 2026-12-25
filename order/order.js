/* The buyer's order page: reads the order's own link (the part after #), asks Ophan for that order and draws it.
   No cookies, no storage, no trackers. Everything is written as text, never as HTML. */
(function () {
  'use strict';
  var API = 'https://sdp-ophan.ophir-marketing-agency.workers.dev/o/';
  var EVERY = 5 * 60 * 1000;                       // looks again every 5 minutes while the page is open
  var LINKS = /^https:\/\/(www\.ups\.com|www\.fedex\.com|tools\.usps\.com|www\.dhl\.com|simdriveperformance\.com)\//;
  var $ = function (id) { return document.getElementById(id); };
  var last = null, lastAt = 0, busy = false, drawn = false;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function day(iso, long) {
    // "2026-12-31" is a calendar day, not a moment: it must not move with the time zone.
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    var d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(iso);
    if (!iso || isNaN(d)) return '';
    return d.toLocaleDateString('en-US', long ? { weekday: 'long', month: 'long', day: 'numeric' } : { month: 'short', day: 'numeric' });
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  function headline(o) {
    if (o.state === 'cancelled') return ['This order was cancelled.', 'If you did not expect that, write to us and we will sort it out.'];
    if (o.state === 'refunded') return ['This order was refunded.', 'If you did not expect that, write to us and we will sort it out.'];
    if (o.step >= 5) return ['It arrived. Time to race.', 'Look over the boxes and the parts before you set everything up. Is something missing or damaged? Send us a photo and we will sort it out.'];
    if (o.outForDelivery) return ['It is out for delivery.', 'Someone may need to be there to sign for it. Look over the boxes when they arrive, and note any damage with the driver.'];
    if (o.step >= 3) return road(o);
    if (o.step === 2) return [o.built ? 'We are building it.' : 'We are getting it ready.', 'You get the tracking link by email as soon as it ships.'];
    return ['We have your order.', 'You get an email when it moves to the next step.'];
  }
  /* On the road, and only what is known: the parcels that are there, the ones still coming, and what has not shipped. */
  function road(o) {
    var n = o.parcels.length, there = o.parcels.filter(function (p) { return p.delivered; }).length;
    if (o.part) return [there && there === n ? 'Part of it has arrived.' : 'Part of it is on its way.', 'The rest ships separately. You get its tracking link by email.'];
    if (there && there < n) return ['Part of it has arrived.', 'The rest is on its way. Follow it with the tracking link below.'];
    if (o.follow) return n ? [n > 1 ? 'Follow each box with its link.' : 'Follow it with its link.', 'The carrier\u2019s page below shows where ' + (n > 1 ? 'each box' : 'it') + ' is now. Does something look wrong? Write to us and we will find it.']
      : ['It has shipped.', 'Write to us and we will tell you where it is.'];
    return ['It is on its way.', o.expected && o.expected >= today() ? 'The carrier expects to deliver it on ' + day(o.expected, true) + '.' : n ? 'Follow it with the tracking link below.' : 'You get the tracking link by email.'];
  }
  function steps(o) {
    return [
      ['You order', 'Thank you. We have it.'],
      [o.built ? 'We build it' : 'We prepare it', o.built ? 'Built to order, for you.' : 'Packed and made ready to ship.'],
      ['It ships', 'With tracking from the day it ships.'],
      ['It arrives', 'Look over the boxes when they come.'],
      ['You race', 'Need a hand with the setup? Write to us or call.']
    ];
  }

  function show(o) {
    var going = o.state === 'going', h = headline(o), now = Math.min(5, Math.max(1, o.step));
    document.title = 'Order ' + o.order + ' | SimDrive Performance';
    $('order-no').textContent = 'Order ' + o.order;
    $('headline').textContent = h[0];
    $('sub').textContent = h[1];
    $('again').hidden = true;

    var list = $('steps');
    list.textContent = '';
    steps(o).forEach(function (s, i) {
      var n = i + 1, li = el('li', 'step ' + (n < now ? 'is-done' : n === now ? 'is-now' : 'is-next'));
      if (n === now) li.setAttribute('aria-current', 'step');
      var when = o.dates[i] ? day(o.dates[i]) : n === now ? 'Now' : n === 4 && o.outForDelivery ? 'Out for delivery'
        : n === 4 && o.step === 3 && o.expected && o.expected >= today() ? 'Expected ' + day(o.expected) : n === now + 1 ? 'Next' : '';
      var words = el('div', 'words');
      words.appendChild(el('p', n === 4 && o.outForDelivery && n > now ? 'when hot' : 'when', when));
      var t = el('h3', '', s[0]);
      t.appendChild(el('span', 'sr', n < now ? ', done' : n === now ? ', this is where it is now' : ', not yet'));
      words.appendChild(t);
      words.appendChild(el('p', 'note', s[1]));
      li.appendChild(el('span', 'node'));
      li.appendChild(words);
      list.appendChild(li);
    });
    $('track').hidden = !going;

    var parcels = $('parcels');
    parcels.textContent = '';
    o.parcels.forEach(function (p) {
      var li = el('li'), ok = LINKS.test(p.url || ''), row = el(ok ? 'a' : 'div', ok ? '' : 'plain'), left = el('span');
      left.appendChild(el('span', 'carrier', p.carrier));
      left.appendChild(el('span', 'number', p.number));
      row.appendChild(left);
      if (ok) { row.href = p.url; row.target = '_blank'; row.rel = 'noopener noreferrer'; }
      if (ok || p.delivered) row.appendChild(el('span', 'go', p.delivered ? 'Delivered' : 'Track it'));
      li.appendChild(row);
      parcels.appendChild(li);
    });
    $('parcels-box').hidden = !going || !o.parcels.length;

    var items = $('items');
    items.textContent = '';
    o.items.forEach(function (it) {
      var li = el('li');
      if (/^https:\/\/cdn\.shopify\.com\//.test(it.image || '')) {
        var img = el('img', 'photo');
        img.alt = ''; img.width = 72; img.height = 72; img.decoding = 'async';
        img.onerror = function () { img.remove(); };
        img.src = it.image + (it.image.indexOf('?') < 0 ? '?' : '&') + 'width=216';
        li.appendChild(img);
      }
      li.appendChild(el('p', '', it.title));
      items.appendChild(li);
    });
    $('below').hidden = false;
    if (o.support) {
      $('mail').textContent = o.support.email; $('mail').href = 'mailto:' + o.support.email + '?subject=' + encodeURIComponent('Order ' + o.order);
      $('call').textContent = o.support.phone; $('call').href = 'tel:+1' + o.support.phone.replace(/\D/g, '');
    }
    draw();
    if (!drawn && going) { drawn = true; $('track').classList.add('draw'); }
  }

  /* The curve runs through the five nodes wherever the page puts them: side by side, or down the phone. */
  function draw() {
    var box = $('track');
    if (box.hidden) return;
    var b = box.getBoundingClientRect(), nodes = [].slice.call(box.querySelectorAll('.node'));
    var pts = nodes.map(function (n) { var r = n.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
    if (pts.length < 5) return;
    var wide = pts[1][0] - pts[0][0] > 80;
    var first = wide ? 'M0 ' + pts[0][1] + ' L' + pts[0].join(' ') : 'M' + pts[0].join(' ');
    var parts = [first];
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], c = pts[i];
      parts.push(wide ? 'C' + (a[0] + c[0]) / 2 + ' ' + a[1] + ' ' + (a[0] + c[0]) / 2 + ' ' + c[1] + ' ' + c.join(' ')
        : 'C' + a[0] + ' ' + (a[1] + c[1]) / 2 + ' ' + c[0] + ' ' + (a[1] + c[1]) / 2 + ' ' + c.join(' '));
    }
    var end = wide ? ' L' + b.width + ' ' + pts[4][1] : '';
    var at = nodes.findIndex(function (n) { return n.parentNode.classList.contains('is-now'); });
    box.querySelector('.rest').setAttribute('d', parts.join(' ') + end);
    box.querySelector('.done').setAttribute('d', parts.slice(0, at + 1).join(' ') + (at === 4 ? end : ''));
  }

  function fail(title, text, again) {
    $('headline').textContent = title;
    $('sub').textContent = text;
    $('again').hidden = !again;
    $('track').hidden = true; $('below').hidden = true;
    $('order-no').textContent = '';
  }
  function fresh() {
    $('fresh').textContent = lastAt ? 'This page updates by itself. Last checked at ' + new Date(lastAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '.' : '';
  }

  function load() {
    var token = location.hash.replace(/^#/, '');
    if (!/^\d{3,7}\.[A-Za-z0-9_-]{43}$/.test(token)) {
      last = null; $('main').removeAttribute('aria-busy');
      return fail('We cannot find this order.', 'Go back to your order email and tap its button once more. If it still does not work, write to us and we will tell you where your order is.', false);
    }
    if (busy) return;
    busy = true;
    fetch(API + token, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('answer ' + r.status);
      return r.json();
    }).then(function (o) {
      if (location.hash.replace(/^#/, '') !== token) return;      // another order was opened meanwhile
      if (!o || !o.ok) { last = null; return fail('We cannot find this order.', 'Go back to your order email and tap its button once more. If it still does not work, write to us and we will tell you where your order is.', false); }
      lastAt = Date.now();
      var same = last === JSON.stringify(o);
      last = JSON.stringify(o);
      if (!same) show(o);
      fresh();
    }).catch(function () {
      // What is on the page stays; only a first read that failed says so.
      if (!last) fail('We cannot reach your order right now.', 'This page did not get an answer. Try again in a minute, or write to us and we will tell you where your order is.', true);
    }).then(function () {
      busy = false;
      $('main').removeAttribute('aria-busy');
      if (location.hash.replace(/^#/, '') !== token) load();
    });
  }

  $('again').addEventListener('click', load);
  window.addEventListener('hashchange', function () { last = null; load(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - lastAt > 60 * 1000) load(); });
  setInterval(function () { if (!document.hidden) load(); }, EVERY);
  if (window.ResizeObserver) new ResizeObserver(draw).observe($('track'));
  else window.addEventListener('resize', draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  load();
})();
