/* SimDrive showroom. Renders only from catalog.json. No trackers, no backend.
   Routes: #/  ·  #/<brand>  ·  #/<brand>/<model>  ·  #/list  ·  #/tim */
(function () {
  "use strict";

  var CONTACT = {
    name: "SimDrive Performance",
    phone: "+19526495710",
    phoneShown: "(952) 649-5710",
    email: "support@simdriveperformance.com",
    store: "https://simdriveperformance.com",
    vcf: "../tim.vcf"
  };
  var PRICE_TTL_MS = 6 * 60 * 60 * 1000; // live prices are refreshed at most every 6 hours per device

  var state = {
    cat: null,
    map3d: null,         // 3d/map.json: which models have a 3D model (null = no 3D buttons)
    filter: "all",
    base: null,          // "home" or a brand id: what is rendered in <main>
    list: [],
    prices: {},          // handle -> { amount, available }
    pricesAt: 0,
    history: [],
    lastFocus: null,
    event: ""
  };

  var $main = document.getElementById("main");
  var $layer = document.getElementById("layer");
  var $toast = document.getElementById("toast");
  var $bar = document.getElementById("bar");
  var $count = document.getElementById("list-count");

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  function money(n) {
    var v = Number(n);
    if (!isFinite(v)) return "";
    return Math.round(v) === v ? usd0.format(v) : usd.format(v);
  }
  function shortDate(iso) {
    if (!iso) return "";
    var m = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    var p = String(iso).split("-");
    return m[Number(p[1]) - 1] + " " + Number(p[2]);
  }
  function toast(msg) {
    $toast.textContent = msg;
    $toast.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { $toast.classList.remove("show"); }, 2600);
  }
  function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
  function read(key, dflt) { try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : dflt; } catch (e) { return dflt; } }

  var ICON = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 6 10-6"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/></svg>',
    cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>',
    play: '<svg class="play" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="rgba(255,255,255,0.92)"/><path d="M26 20l18 12-18 12z" fill="#1c2630"/></svg>'
  };

  function imgTag(image, kind, opts) {
    opts = opts || {};
    if (!image || !image.src) return "";
    var a = kind === "tile" ? [480, 960] : [800, 1280];
    var sizes = kind === "tile"
      ? "(min-width: 1100px) 25vw, (min-width: 820px) 33vw, 50vw"
      : "(min-width: 900px) 60vw, 100vw";
    var w = image.w || a[1], h = image.h || Math.round(a[1] * 0.75);
    var smallW = Math.min(a[0], w);
    var srcset = esc(image.src) + "-" + a[0] + ".webp " + smallW + "w" + (w > a[0] ? ", " + esc(image.src) + "-" + a[1] + ".webp " + w + "w" : "");
    return '<img src="' + esc(image.src) + "-" + a[0] + '.webp" srcset="' + srcset + '" sizes="' + sizes +
      '" width="' + w + '" height="' + h + '" alt="' + esc(image.alt || "") + '"' +
      (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }

  /* ---------- catalog access ---------- */
  function liveBrands() { return (state.cat.brands || []).filter(function (b) { return b.status === "live"; }).sort(function (a, b) { return (a.order || 99) - (b.order || 99); }); }
  function liveModels(b) { return (b.models || []).filter(function (m) { return m.status === "live"; }); }
  function matches(m) { return state.filter === "all" || (m.use || []).indexOf(state.filter) !== -1; }
  function brandById(id) { return liveBrands().filter(function (b) { return b.id === id; })[0]; }
  function modelById(b, id) { return liveModels(b).filter(function (m) { return m.id === id; })[0]; }
  function filterLabel(id) { var f = (state.cat.filters || []).filter(function (x) { return x.id === id; })[0]; return f ? f.label : id; }

  /* ---------- prices ---------- */
  function priceOf(p) {
    // returns { compact, label, value, note, handle }
    if (!p || p.mode === "quote") return { compact: "Quote only", label: "Price", value: "Quote only", note: "Every configuration is priced in writing." };
    if (p.mode === "estimate") {
      return { compact: (p.label || "Estimated") + " " + money(p.amount), label: p.label || "Estimated", value: money(p.amount), note: p.note || "" };
    }
    if (p.mode === "live") {
      var live = state.prices[p.handle];
      var fresh = live && (Date.now() - state.pricesAt) < PRICE_TTL_MS * 4;
      if (live && fresh && live.amount) {
        if (live.available === false) return { compact: "Out of stock today", label: "Today", value: "Out of stock today", note: "Ask us when it is back.", handle: p.handle };
        return { compact: money(live.amount), label: "Today's price", value: money(live.amount), note: "", handle: p.handle };
      }
      return { compact: money(p.fallback), label: "Price as of " + shortDate(p.asOf), value: money(p.fallback), note: "Today's price shows when you are online.", handle: p.handle };
    }
    return { compact: "", label: "", value: "", note: "" };
  }
  function allLiveHandles() {
    var hs = [];
    liveBrands().forEach(function (b) {
      liveModels(b).forEach(function (m) {
        if (m.price && m.price.mode === "live" && m.price.handle) hs.push(m.price.handle);
        (m.variants || []).forEach(function (v) { if (v.price && v.price.mode === "live" && v.price.handle) hs.push(v.price.handle); });
      });
    });
    return hs.filter(function (h, i) { return hs.indexOf(h) === i; });
  }
  function fetchPrices() {
    var api = state.cat.store && state.cat.store.storefrontApi;
    var handles = allLiveHandles();
    if (!api || !handles.length || !navigator.onLine) return;
    if (Date.now() - state.pricesAt < PRICE_TTL_MS && Object.keys(state.prices).length) return;
    var chunks = [];
    for (var i = 0; i < handles.length; i += 20) chunks.push(handles.slice(i, i + 20));
    Promise.all(chunks.map(function (chunk) {
      var q = "{" + chunk.map(function (h, j) {
        return "p" + j + ': product(handle: "' + h.replace(/[^a-z0-9-]/gi, "") + '") { handle availableForSale priceRange { minVariantPrice { amount } } }';
      }).join(" ") + "}";
      return fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: q }) })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    })).then(function (results) {
      var got = 0;
      results.forEach(function (res) {
        if (!res || !res.data) return;
        Object.keys(res.data).forEach(function (k) {
          var p = res.data[k];
          if (p && p.handle) { state.prices[p.handle] = { amount: Number(p.priceRange.minVariantPrice.amount), available: p.availableForSale }; got++; }
        });
      });
      if (got) {
        state.pricesAt = Date.now();
        store("sd-prices", { at: state.pricesAt, map: state.prices });
        refreshPriceNodes();
      }
    });
  }
  function refreshPriceNodes() {
    var nodes = document.querySelectorAll("[data-price]");
    Array.prototype.forEach.call(nodes, function (n) {
      var p = JSON.parse(n.getAttribute("data-price"));
      var info = priceOf(p);
      if (n.getAttribute("data-kind") === "compact") n.textContent = info.compact;
      else n.innerHTML = priceBlockInner(info, p);
    });
  }

  /* ---------- views ---------- */
  /* ---------- 3D room entrances (the list of models that have a 3D model is 3d/map.json, copied there by the room's build) ---------- */
  function view3dFor(b, m) {
    var bm = state.map3d && state.map3d.brands && state.map3d.brands[b.id]; if (!bm) return null;
    var entries = m ? bm[m.id] : null; if (m && !entries) return null;
    if (!m) return Object.keys(bm).length ? { b: b.id, model: "" } : null;
    var pick = entries.filter(function (e) { return e.open; })[0] || entries[0];
    return { b: b.id, model: pick.model };
  }
  function view3dHref(v) { return "../3d/#b=" + encodeURIComponent(v.b) + (v.model ? "&m=" + encodeURIComponent(v.model) : ""); }
  function view3dBar(href, label) {
    return '<p class="view3d"><a class="btn btn-primary" href="' + esc(href) + '">' + ICON.cube + esc(label) + "</a></p>";
  }
  function filterControl() {
    return '<div class="filter" role="group" aria-label="Show models for">' +
      (state.cat.filters || []).map(function (f) {
        return '<button type="button" data-filter="' + esc(f.id) + '" aria-pressed="' + (state.filter === f.id) + '">' + esc(f.label) + "</button>";
      }).join("") + "</div>";
  }

  function logoPlate(b, cls) {
    var inner = b.logo && b.logo.src
      ? '<img src="' + esc(b.logo.src) + '" alt="' + esc(b.name) + ' logo" width="' + (b.logo.w || 600) + '" height="' + (b.logo.h || 200) + '">'
      : '<span class="wordmark">' + esc(b.name) + "</span>";
    return '<div class="brand-plate ' + (cls || "") + '">' + inner + "</div>";
  }

  function renderHome() {
    var brands = liveBrands().filter(function (b) { return liveModels(b).some(matches); });
    var show3d = state.map3d && state.map3d.brands && state.filter !== "home";
    var html = '<section class="intro"><h1>Racing simulators, from one home rig to a full venue room.</h1>' +
      "<p>Authorized seller of VRX and DOF Reality motion simulators. Tap a brand to see every model, its photos and its specs.</p></section>" +
      (show3d ? view3dBar("../3d/", "See them in your space, in 3D") : "") +
      filterControl() +
      '<div class="brand-grid">' + brands.map(function (b) {
        var n = liveModels(b).filter(matches).length;
        return '<a class="brand-card" href="#/' + esc(b.id) + '">' + logoPlate(b) +
          '<h2 class="brand-name badge-type">' + esc(b.name) + "</h2>" +
          '<p class="brand-line">' + esc(b.tagline || "") + "</p>" +
          '<p class="brand-count">' + n + (n === 1 ? " model" : " models") + "</p></a>";
      }).join("") + "</div>" +
      (brands.length ? "" : '<p class="empty">No brand matches this filter yet.</p>');
    $main.innerHTML = html;
    document.title = "Showroom | SimDrive Performance";
  }

  function tile(b, m) {
    var t = m.tile || (m.media || [])[0];
    var tag = (m.tags || []).filter(function (t) { return t !== "Quote only"; })[0];
    var flag = tag ? '<span class="tile-flag">' + esc(tag) + "</span>" : "";
    return '<a class="tile" href="#/' + esc(b.id) + "/" + esc(m.id) + '" data-model="' + esc(m.id) + '">' +
      '<div class="tile-plate' + (t && t.fit === "contain" ? " is-contain" : "") + '">' + imgTag(t, "tile") + flag + "</div>" +
      '<h3 class="tile-name badge-type">' + esc(m.name) + "</h3>" +
      '<p class="tile-line">' + esc(m.line || "") + "</p>" +
      '<p class="tile-price num" data-kind="compact" data-price=\'' + esc(JSON.stringify(m.price || { mode: "quote" })) + "'>" + esc(priceOf(m.price).compact) + "</p></a>";
  }

  function renderBrand(b) {
    var models = liveModels(b);
    var shown = models.filter(matches);
    var askRest = state.filter === "venue" ? models.filter(function (m) { return !matches(m) && m.commercial === "ask"; }) : [];
    var groups = [];
    shown.forEach(function (m) {
      var key = m.series || b.name;
      var g = groups.filter(function (x) { return x.key === key; })[0];
      if (!g) { g = { key: key, items: [] }; groups.push(g); }
      g.items.push(m);
    });
    if (groups.length > 1 && groups.length >= shown.length * 0.6) groups = [{ key: b.name, items: shown }];
    var html = '<a class="back" href="#/">' + ICON.back + "All brands</a>" +
      '<section class="brand-head">' + logoPlate(b) +
      '<div><h1 class="badge-type">' + esc(b.name) + "</h1><p>" + esc(b.about || b.tagline || "") + "</p></div></section>" +
      (state.filter !== "home" && view3dFor(b, null) ? view3dBar(view3dHref(view3dFor(b, null)), "See them in your space, in 3D") : "") +
      filterControl() +
      groups.map(function (g) {
        return '<section class="series">' + (groups.length > 1 || g.key !== b.name ? '<h2 class="badge-type">' + esc(g.key) + "</h2>" : "") +
          '<div class="tile-grid">' + g.items.map(function (m) { return tile(b, m); }).join("") + "</div></section>";
      }).join("") +
      (shown.length ? "" : '<p class="empty">No ' + esc(b.name) + " model is listed " + esc(filterLabel(state.filter).toLowerCase()) + ".</p>") +
      (askRest.length ? '<details class="more"><summary>Home models. Thinking of one for a venue? Ask us first.</summary><div class="tile-grid">' +
        askRest.map(function (m) { return tile(b, m); }).join("") + "</div></details>" : "") +
      (b.disclaimer ? '<p class="brand-note">' + esc(b.disclaimer) + "</p>" : "") +
      (b.storeUrl ? '<p class="brand-store"><a href="' + esc(b.storeUrl) + '" target="_blank" rel="noopener">All ' + esc(b.name) + " in the SimDrive store</a></p>" : "");
    $main.innerHTML = html;
    document.title = b.name + " | SimDrive Showroom";
  }

  function renderBase(base, keepScroll) {
    if (base === "home") renderHome(); else renderBrand(brandById(base));
    state.base = base;
    if (!keepScroll) { if (lockY !== null) lockY = 0; else window.scrollTo(0, 0); }
  }

  /* ---------- model sheet ---------- */
  function mergedSpecs(m, v) {
    var out = {};
    Object.keys(m.specs || {}).forEach(function (k) { out[k] = m.specs[k]; });
    if (v && v.specs) Object.keys(v.specs).forEach(function (k) { out[k] = v.specs[k]; });
    return out;
  }
  function priceBlockInner(info, p) {
    return '<p class="price-label">' + esc(info.label) + '</p><p class="price-value num">' + esc(info.value) + "</p>" +
      (info.note ? '<p class="price-note">' + esc(info.note) + "</p>" : "");
  }
  function specPlate(specs, retail) {
    var groups = state.cat.specGroups || [];
    return '<section class="specs" aria-label="Specifications"><h3>Specifications</h3>' + groups.map(function (g) {
      var rows = (specs[g.id] || []).filter(function (r) { return !retail || (r.value != null && r.value !== ""); });
      if (retail && !rows.length) return "";
      var body = rows.length
        ? "<dl>" + rows.map(function (r) {
            return '<div class="spec-row"><dt>' + esc(r.label) + "</dt>" +
              (r.value == null || r.value === "" ? '<dd class="tbc">Confirmed in your quote</dd>' : "<dd>" + esc(r.value) + "</dd>") + "</div>";
          }).join("") + "</dl>"
        : '<p class="spec-tbc">Confirmed in your quote</p>';
      return '<div class="spec-group"><h4>' + esc(g.label) + "</h4>" + body + "</div>";
    }).join("") +
      (retail
        ? '<p class="spec-foot">From the brand\'s published specs and the SimDrive store. Ask us about anything not listed.</p>'
        : '<p class="spec-foot">From the brand\'s published specs. Configurations, lead times and anything marked "Confirmed in your quote" are set in writing before you order.</p>') + "</section>";
  }
  function inList(b, m) { return state.list.some(function (x) { return x.b === b.id && x.m === m.id; }); }

  function openModel(b, m) {
    var media = (m.media || []).filter(function (x) { return x && x.src; });
    var vIndex = 0;
    var variant = (m.variants || [])[0] || null;
    var slides = media.map(function (x, i) {
      if (x.type === "video") {
        return '<figure class="slide" data-i="' + i + '"><video muted loop playsinline preload="none" poster="' + esc(x.poster) + '-800.webp" aria-label="' + esc(x.alt || x.caption || m.name + " video") + '"><source src="' + esc(x.src) + '" type="video/mp4"></video>' +
          '<button class="video-btn" type="button" aria-label="Play video" style="position:absolute;inset:0;background:none;border:0;cursor:pointer">' + ICON.play + "</button>" +
          (x.caption ? "<figcaption><span>" + esc(x.caption) + "</span></figcaption>" : "") + "</figure>";
      }
      return '<figure class="slide' + (x.fit === "contain" ? " is-contain" : "") + '" data-i="' + i + '">' + imgTag(x, "gallery", { eager: i === 0 }) +
        (x.caption ? "<figcaption><span>" + esc(x.caption) + "</span></figcaption>" : "") + "</figure>";
    }).join("");
    var thumbs = media.map(function (x, i) {
      var t = x.type === "video" ? { src: x.poster, alt: "" } : x;
      return '<button type="button" data-go="' + i + '" aria-label="Photo ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : "") + '><img src="' + esc(t.src) + '-800.webp" alt="" loading="lazy"></button>';
    }).join("");

    var html = '<div class="scrim" data-close></div>' +
      '<article class="sheet" role="dialog" aria-modal="true" aria-labelledby="m-title">' +
      '<div class="sheet-top"><button class="round" type="button" data-close aria-label="Close">' + ICON.close + "</button></div>" +
      '<div class="model"><div class="model-media">' +
      '<span class="counter num" aria-live="polite">1 / ' + media.length + "</span>" +
      '<div class="gallery" tabindex="0" aria-label="Photos of ' + esc(m.name) + '">' + slides + "</div>" +
      '<div class="gal-nav"><button class="round" type="button" data-step="-1" aria-label="Previous photo">' + ICON.back + '</button><button class="round" type="button" data-step="1" aria-label="Next photo">' + ICON.next + "</button></div>" +
      '<div class="thumbs">' + thumbs + "</div></div>" +
      '<div class="model-body">' +
      '<p class="model-kicker">' + esc(b.name) + (m.series ? " " + esc(m.series) : "") + "</p>" +
      '<h2 id="m-title" class="badge-type">' + esc(m.name) + "</h2>" +
      (m.line ? '<p class="model-line">' + esc(m.line) + "</p>" : "") +
      ((m.tags || []).length || (m.use || []).length ? '<ul class="tags">' +
        (m.tags || []).filter(function (t) { return t !== "Quote only"; }).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
        (m.use || []).map(function (u) { return "<li>" + esc(filterLabel(u)) + "</li>"; }).join("") + "</ul>" : "") +
      ((m.variants || []).length > 1 ? '<div class="seg" role="group" aria-label="Version">' + m.variants.map(function (v, i) {
        return '<button type="button" data-variant="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(v.name) + "</button>";
      }).join("") + "</div>" : "") +
      '<div class="variant-info" data-slot="vinfo"></div>' +
      '<div class="price" data-slot="price"></div>' +
      '<div class="actions">' +
      '<button class="btn btn-primary" type="button" data-ask>Ask about this model</button>' +
      '<button class="btn" type="button" data-toggle-list aria-pressed="' + inList(b, m) + '">' + (inList(b, m) ? "In my list" : "Add to my list") + "</button></div>" +
      (view3dFor(b, m) ? view3dBar(view3dHref(view3dFor(b, m)), "See it in your space, in 3D") : "") +
      '<p class="price-links" data-slot="links"></p>' +
      '<div data-slot="specs"></div>' +
      "</div></div></article>";

    showLayer(html, "model");
    var sheet = $layer.querySelector(".sheet");
    var gallery = $layer.querySelector(".gallery");
    var counter = $layer.querySelector(".counter");
    var thumbBtns = $layer.querySelectorAll(".thumbs button");

    function paintVariant() {
      variant = (m.variants || [])[vIndex] || null;
      var p = (variant && variant.price) || m.price;
      var info = priceOf(p);
      var slot = sheet.querySelector('[data-slot="price"]');
      slot.setAttribute("data-price", JSON.stringify(p || { mode: "quote" }));
      slot.innerHTML = priceBlockInner(info, p);
      var storeUrl = (variant && variant.storeUrl) || m.storeUrl;
      var links = [];
      if (storeUrl) links.push('<a href="' + esc(storeUrl) + '" target="_blank" rel="noopener">See it in the store</a>');
      if (m.quoteUrl && (!p || p.mode !== "live")) links.push('<a href="' + esc(m.quoteUrl) + '" target="_blank" rel="noopener">Request your official quote</a>');
      sheet.querySelector('[data-slot="links"]').innerHTML = links.join("");
      var p0 = (variant && variant.price) || m.price;
      sheet.querySelector('[data-slot="specs"]').innerHTML = specPlate(mergedSpecs(m, variant), !!(p0 && p0.mode === "live"));
      var vi = sheet.querySelector('[data-slot="vinfo"]');
      vi.innerHTML = variant && (m.variants || []).length > 1 && (variant.line || variant.note)
        ? (variant.line ? '<p class="variant-line">' + esc(variant.line) + "</p>" : "") + (variant.note ? '<p class="variant-note">' + esc(variant.note) + "</p>" : "")
        : "";
      Array.prototype.forEach.call(sheet.querySelectorAll("[data-variant]"), function (btn, i) { btn.setAttribute("aria-pressed", String(i === vIndex)); });
    }
    paintVariant();

    function current() { return Math.round(gallery.scrollLeft / Math.max(1, gallery.clientWidth)); }
    function go(i) {
      var n = media.length; if (!n) return;
      i = Math.max(0, Math.min(n - 1, i));
      gallery.scrollTo({ left: i * gallery.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    var raf = 0;
    gallery.addEventListener("scroll", function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var i = current();
        counter.textContent = (i + 1) + " / " + media.length;
        Array.prototype.forEach.call(thumbBtns, function (t, k) { t.setAttribute("aria-current", String(k === i)); });
        Array.prototype.forEach.call(gallery.querySelectorAll("video"), function (v) { if (!v.paused) v.pause(); });
      });
    }, { passive: true });
    gallery.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(current() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current() - 1); }
    });

    sheet.addEventListener("click", function (e) {
      var t = e.target.closest("button, a");
      if (!t) return;
      if (t.hasAttribute("data-step")) go(current() + Number(t.getAttribute("data-step")));
      else if (t.hasAttribute("data-go")) go(Number(t.getAttribute("data-go")));
      else if (t.hasAttribute("data-variant")) { vIndex = Number(t.getAttribute("data-variant")); paintVariant(); }
      else if (t.hasAttribute("data-ask")) openContact({ brand: b, model: m, variant: variant });
      else if (t.hasAttribute("data-toggle-list")) {
        toggleList(b, m, variant);
        var on = inList(b, m);
        t.setAttribute("aria-pressed", String(on));
        t.textContent = on ? "In my list" : "Add to my list";
        toast(on ? "Added to your list" : "Removed from your list");
      } else if (t.classList.contains("video-btn")) {
        var v = t.parentNode.querySelector("video");
        if (v.paused) { v.play(); t.style.opacity = "0"; } else { v.pause(); t.style.opacity = "1"; }
      }
    });
    document.title = b.name + " " + m.name + " | SimDrive Showroom";
  }

  /* ---------- list ---------- */
  function syncCount() {
    var n = state.list.length;
    $count.textContent = String(n);
    $count.hidden = n === 0;
  }
  function toggleList(b, m, v) {
    var i = -1;
    state.list.forEach(function (x, k) { if (x.b === b.id && x.m === m.id) i = k; });
    if (i >= 0) state.list.splice(i, 1);
    else state.list.push({ b: b.id, m: m.id, v: v ? v.name : "" });
    store("sd-list", state.list);
    syncCount();
  }
  function listLines() {
    return state.list.map(function (x) {
      var b = brandById(x.b); var m = b && modelById(b, x.m);
      return m ? "- " + b.name + " " + m.name + (x.v ? " (" + x.v + ")" : "") : null;
    }).filter(Boolean);
  }

  /* ---------- contact ---------- */
  function messageFor(ctx) {
    var lines, subject;
    if (ctx && ctx.model) {
      var label = ctx.brand.name + " " + ctx.model.name + (ctx.variant && (ctx.model.variants || []).length > 1 ? " (" + ctx.variant.name + ")" : "");
      subject = "Question about the " + label;
      lines = ["Hi,", "", "I would like to know more about the " + label + "."];
    } else if (ctx && ctx.list) {
      subject = "My simulator list";
      lines = ["Hi,", "", "These are the models I am interested in:"].concat(listLines());
    } else {
      subject = "Racing simulators";
      lines = ["Hi,", ""];
    }
    if (state.event) lines.push("", "We met at " + state.event + ".");
    lines.push("", "Sent from the SimDrive showroom");
    return { subject: subject, body: lines.join("\n") };
  }
  function contactRows(ctx) {
    var msg = messageFor(ctx);
    var mailto = "mailto:" + CONTACT.email + "?subject=" + encodeURIComponent(msg.subject) + "&body=" + encodeURIComponent(msg.body);
    var sms = "sms:" + CONTACT.phone + "?&body=" + encodeURIComponent(msg.body.replace(/\n+/g, " ").replace("Hi, ", "Hi. "));
    return '<ul class="rows">' +
      '<li><a href="' + esc(mailto) + '">' + ICON.mail + '<span class="row-main"><strong>Email us</strong><span>' + esc(CONTACT.email) + "</span></span></a></li>" +
      '<li><a href="' + esc(sms) + '">' + ICON.text + '<span class="row-main"><strong>Text us</strong><span>' + esc(CONTACT.phoneShown) + "</span></span></a></li>" +
      '<li><a href="tel:' + CONTACT.phone + '">' + ICON.phone + '<span class="row-main"><strong>Call us</strong><span>' + esc(CONTACT.phoneShown) + "</span></span></a></li>" +
      '<li><a href="' + CONTACT.store + '" target="_blank" rel="noopener">' + ICON.store + '<span class="row-main"><strong>Visit the store</strong><span>simdriveperformance.com</span></span></a></li>' +
      "</ul>";
  }
  function openContact(ctx) {
    var title = ctx && ctx.model ? "Ask about the " + ctx.model.name : "Contact us";
    var lead = ctx && ctx.model ? "Your message names this model, so we know what you saw." : "SimDrive Performance. Authorized seller of VRX and DOF Reality motion simulators.";
    showLayer('<div class="scrim" data-close></div><section class="panel" role="dialog" aria-modal="true" aria-labelledby="p-title">' +
      '<div class="panel-head"><h2 id="p-title">' + esc(title) + '</h2><button class="round" type="button" data-close aria-label="Close">' + ICON.close + "</button></div>" +
      "<p>" + esc(lead) + "</p>" + contactRows(ctx) + "</section>", ctx && ctx.model ? "contact-over" : "contact");
  }
  function openList() {
    var items = state.list.map(function (x, i) {
      var b = brandById(x.b); var m = b && modelById(b, x.m);
      if (!m) return "";
      var t = m.tile || (m.media || [])[0];
      return '<div class="list-item">' + (t ? '<img src="' + esc(t.src) + '-480.webp" alt="">' : "") +
        '<div class="grow"><strong>' + esc(b.name + " " + m.name) + "</strong><span>" + esc(x.v || priceOf(m.price).compact) + "</span></div>" +
        '<button class="link-btn" type="button" data-remove="' + i + '">Remove</button></div>';
    }).join("");
    showLayer('<div class="scrim" data-close></div><section class="panel" role="dialog" aria-modal="true" aria-labelledby="l-title">' +
      '<div class="panel-head"><h2 id="l-title">My list</h2><button class="round" type="button" data-close aria-label="Close">' + ICON.close + "</button></div>" +
      (state.list.length
        ? items + '<p style="margin-top:14px">Send it to us and we will come back with options and prices in writing.</p>' + contactRows({ list: true })
        : "<p>Tap \"Add to my list\" on any model to keep it here. Then send it to us in one message.</p>") +
      "</section>", "list");
    $layer.querySelector(".panel").addEventListener("click", function (e) {
      var t = e.target.closest("[data-remove]");
      if (!t) return;
      state.list.splice(Number(t.getAttribute("data-remove")), 1);
      store("sd-list", state.list); syncCount(); openList();
    });
  }

  /* ---------- Tim's menu (#/tim, not linked anywhere) ---------- */
  function openTim() {
    var brands = liveBrands();
    showLayer('<div class="scrim" data-close></div><section class="panel" role="dialog" aria-modal="true" aria-labelledby="t-title">' +
      '<div class="panel-head"><h2 id="t-title">Tim\'s tools</h2><button class="round" type="button" data-close aria-label="Close">' + ICON.close + "</button></div>" +
      "<p>Catalog updated " + esc(shortDate(state.cat.updated)) + ".</p>" +
      '<button class="btn btn-block" type="button" data-offline>Keep everything offline on this phone</button>' +
      '<h3 style="margin:22px 0 8px;font-size:1rem">Link for one prospect</h3>' +
      '<div class="field"><label for="lk-v">Opens on</label><select id="lk-v">' + (state.cat.filters || []).map(function (f) { return '<option value="' + esc(f.id) + '">' + esc(f.label) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="lk-b">Brand</label><select id="lk-b"><option value="">All brands</option>' + brands.map(function (b) { return '<option value="' + esc(b.id) + '">' + esc(b.name) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="lk-e">Where you met (added to their message)</label><input id="lk-e" placeholder="CES 2027" autocomplete="off"></div>' +
      '<p class="out" id="lk-out"></p><button class="btn btn-block" type="button" data-copy>Copy link</button>' +
      '<h3 style="margin:22px 0 8px;font-size:1rem">Look</h3>' +
      '<div class="seg" role="group" aria-label="Look"><button type="button" data-theme-set="alu" aria-pressed="' + (document.documentElement.getAttribute("data-theme") !== "pit") + '">Aluminium</button><button type="button" data-theme-set="pit" aria-pressed="' + (document.documentElement.getAttribute("data-theme") === "pit") + '">Pit</button></div>' +
      '<h3 style="margin:22px 0 8px;font-size:1rem">QR codes</h3>' +
      '<div class="qr-pair"><figure><img src="../assets/qr/qr-card.svg" alt="QR code for the card" width="240" height="240"><figcaption>Card and contact</figcaption></figure>' +
      '<figure><img src="../assets/qr/qr-showroom.svg" alt="QR code for the showroom" width="240" height="240"><figcaption>Showroom</figcaption></figure></div>' +
      "</section>", "tim");
    var panel = $layer.querySelector(".panel");
    function link() {
      var v = panel.querySelector("#lk-v").value, b = panel.querySelector("#lk-b").value, e = panel.querySelector("#lk-e").value.trim();
      var u = new URL(location.origin + location.pathname);
      if (v && v !== "all") u.searchParams.set("v", v);
      if (b) u.searchParams.set("b", b);
      if (e) u.searchParams.set("e", e);
      panel.querySelector("#lk-out").textContent = u.toString();
      return u.toString();
    }
    link();
    panel.addEventListener("input", link);
    panel.addEventListener("click", function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.hasAttribute("data-copy")) {
        var u = link();
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast("Link copied"); }, function () { toast("Hold the link to copy it"); });
      } else if (t.hasAttribute("data-offline")) cacheEverything();
      else if (t.hasAttribute("data-theme-set")) {
        var th = t.getAttribute("data-theme-set");
        if (th === "pit") document.documentElement.setAttribute("data-theme", "pit"); else document.documentElement.removeAttribute("data-theme");
        store("sd-theme-pick", th);
        try { localStorage.setItem("sd-theme", th); } catch (err) {}
        Array.prototype.forEach.call(panel.querySelectorAll("[data-theme-set]"), function (x) { x.setAttribute("aria-pressed", String(x === t)); });
      }
    });
  }
  function allMediaUrls() {
    var urls = [];
    liveBrands().forEach(function (b) {
      if (b.logo && b.logo.src) urls.push(b.logo.src);
      liveModels(b).forEach(function (m) {
        [m.tile].concat(m.media || []).forEach(function (x) {
          if (!x || !x.src) return;
          if (x.type === "video") { urls.push(x.src); if (x.poster) urls.push(x.poster + "-800.webp", x.poster + "-1280.webp"); }
          else if (x === m.tile) urls.push(x.src + "-480.webp", x.src + "-960.webp");
          else urls.push(x.src + "-800.webp", x.src + "-1280.webp");
        });
      });
    });
    return urls.filter(function (u, i) { return urls.indexOf(u) === i; }).map(function (u) { return new URL(u, location.href).toString(); });
  }
  function cacheEverything() {
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) { toast("Open this page once more, then try again"); return; }
    var urls = allMediaUrls();
    toast("Saving " + urls.length + " files for offline use");
    navigator.serviceWorker.controller.postMessage({ type: "cache-all", urls: urls });
  }

  /* ---------- layer plumbing ---------- */
  // One page scrolls at a time (Tim, Dec 10: on phones the model sheet and the page under it
  // both scrolled). The page under a layer is pinned in place (body fixed at its scroll
  // position) so iOS and Android cannot scroll it or collapse their toolbars, then put back.
  var lockY = null;
  function lockScroll() {
    if (lockY !== null) return;
    lockY = window.scrollY;
    var b = document.body.style;
    b.position = "fixed"; b.top = -lockY + "px"; b.left = "0"; b.right = "0"; b.width = "100%"; b.overflow = "hidden";
  }
  function unlockScroll() {
    if (lockY === null) return;
    var y = lockY, b = document.body.style;
    lockY = null;
    b.position = ""; b.top = ""; b.left = ""; b.right = ""; b.width = ""; b.overflow = "";
    window.scrollTo(0, y);
  }
  function showLayer(html, kind) {
    if ($layer.hidden) state.lastFocus = document.activeElement;
    $layer.innerHTML = html;
    $layer.hidden = false;
    $layer.setAttribute("data-kind", kind);
    document.documentElement.setAttribute("data-layer", kind);
    lockScroll();
    var dlg = $layer.querySelector("[role=dialog]");
    if (dlg) { dlg.setAttribute("tabindex", "-1"); dlg.focus({ preventScroll: true }); }
  }
  function hideLayer() {
    $layer.hidden = true;
    $layer.innerHTML = "";
    document.documentElement.removeAttribute("data-layer");
    unlockScroll();
    if (state.lastFocus && document.contains(state.lastFocus)) state.lastFocus.focus({ preventScroll: true });
  }
  function baseHash() { return state.base && state.base !== "home" ? "#/" + state.base : "#/"; }
  function closeLayer() {
    var kind = $layer.getAttribute("data-kind");
    if (kind === "contact-over") { // back to the model sheet underneath
      route(); return;
    }
    var prev = state.history[state.history.length - 1];
    if (location.hash && location.hash !== baseHash() && prev === baseHash()) history.back();
    else if (location.hash && location.hash !== baseHash()) location.hash = baseHash();
    else hideLayer();
  }
  $layer.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) { e.preventDefault(); closeLayer(); } });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$layer.hidden) { e.preventDefault(); closeLayer(); }
    if (e.key === "Tab" && !$layer.hidden) { // keep focus inside the open layer
      var f = $layer.querySelectorAll("a[href], button:not([disabled]), select, input, [tabindex]:not([tabindex='-1'])");
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- routing ---------- */
  function route() {
    var parts = (location.hash || "#/").replace(/^#\/?/, "").split("/").filter(Boolean);
    var first = parts[0] || "";
    if (first === "list" || first === "tim" || first === "contact") {
      if (!state.base) renderBase("home");
      if (first === "list") openList(); else if (first === "tim") openTim(); else openContact(null);
      return;
    }
    var b = first ? brandById(first) : null;
    var base = b ? b.id : "home";
    if (state.base !== base) renderBase(base, false);
    var m = b && parts[1] ? modelById(b, parts[1]) : null;
    if (m) openModel(b, m); else if (!$layer.hidden) hideLayer();
  }
  var lastHash = location.hash || "#/";
  window.addEventListener("hashchange", function () {
    state.history.push(lastHash);
    if (state.history.length > 30) state.history.shift();
    lastHash = location.hash || "#/";
    route();
  });

  document.addEventListener("click", function (e) {
    var f = e.target.closest("[data-filter]");
    if (f) {
      state.filter = f.getAttribute("data-filter");
      store("sd-filter", state.filter);
      var y = window.scrollY;
      renderBase(state.base || "home", true);
      window.scrollTo(0, y);
      return;
    }
    var o = e.target.closest("[data-open]");
    if (o) {
      var what = o.getAttribute("data-open");
      if (what === "list") openList(); else openContact(null);
    }
  });
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (!t || t.tagName !== "IMG") return;
    var slide = t.closest(".slide"), thumb = t.closest(".thumbs button");
    if (slide) slide.classList.add("is-missing");
    if (thumb) thumb.classList.add("is-missing");
  }, true);
  window.addEventListener("scroll", function () { $bar.classList.toggle("is-scrolled", window.scrollY > 8); }, { passive: true });

  /* ---------- start ---------- */
  function start() {
    var q = new URLSearchParams(location.search);
    state.list = read("sd-list", []);
    var cached = read("sd-prices", null);
    if (cached && cached.map) { state.prices = cached.map; state.pricesAt = cached.at || 0; }
    var fv = q.get("v");
    state.filter = (fv === "venue" || fv === "home" || fv === "all") ? fv : read("sd-filter", "all");
    var ev = q.get("e");
    if (ev) { try { sessionStorage.setItem("sd-event", ev.slice(0, 60)); } catch (e) {} }
    try { state.event = sessionStorage.getItem("sd-event") || ""; } catch (e) {}
    syncCount();

    var map3d = fetch("../3d/map.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    fetch("catalog.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("catalog " + r.status); return r.json(); })
      .then(function (cat) { return map3d.then(function (m) { state.map3d = m; return cat; }); })
      .then(function (cat) {
        state.cat = cat;
        var qb = q.get("b");
        if (qb && !location.hash && brandById(qb)) history.replaceState(null, "", "#/" + qb);
        route();
        fetchPrices();
        window.addEventListener("online", fetchPrices);
      })
      .catch(function () {
        $main.innerHTML = '<p class="empty">The lineup did not load. Check the connection and open this page again.</p>';
      });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("../sw.js", { scope: "../" }).catch(function (e) { console.warn("offline mode unavailable:", e && e.message); });
      navigator.serviceWorker.addEventListener("message", function (e) {
        if (e.data && e.data.type === "cache-all-done") toast(e.data.ok + " of " + e.data.total + " files saved for offline use");
      });
    }
  }
  start();
})();
