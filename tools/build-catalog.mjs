// build-catalog.mjs: one command builds showroom/catalog.json and showroom/media/.
//
//   node tools/build-catalog.mjs                       quote-only VRX (safe for the public repo)
//   node tools/build-catalog.mjs --with-vrx-estimates  adds VRX 2024 list estimates from _private/ (never commit the result)
//   flags: --refresh (re-read store product data), --force-media (rebuild every image), --no-check
//
// Steps: read tools/catalog-source.mjs, fetch store data and raw media into _src/ (cached),
// build web media, assemble the catalog (DOF spec tables are parsed from the live product text),
// remove media files nothing points to, then run tools/check.mjs.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BRANDS, UPDATED, STORE, VRX_RAW } from './catalog-source.mjs';
import { fetchProducts, fetchMediaJobs, SRC } from './fetch-media.mjs';
import { buildImage, buildVideo, buildLogo, saveManifest, MEDIA, SHOWROOM } from './build-media.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CDN = 'https://cdn.shopify.com/s/files/1/0809/4095/7912/files/';
const ESTIMATES_FILE = path.join(ROOT, '_private', 'vrx-estimates.json');
const GROUPS = ['space', 'power', 'network', 'motion', 'controls', 'software', 'included', 'delivery'];

const rel = (abs) => path.relative(SHOWROOM, abs).replace(/\\/g, '/');
const safeName = (s) => s.normalize('NFKD').replace(/[^\x00-\x7F]/g, '').replace(/[^A-Za-z0-9._-]+/g, '_');

// ---------------------------------------------------------------- refs and fetch plan
function allHandles() {
  const hs = [];
  for (const b of BRANDS) for (const m of b.models) {
    if (m.handle) hs.push(m.handle);
    for (const v of m.variants || []) if (v.handle) hs.push(v.handle);
    for (const r of [m.tile?.from, ...(m.media || []).map((x) => x.from)]) if (r?.startsWith('product:')) hs.push(r.slice(8).split('#')[0]);
  }
  for (const b of BRANDS) if (b.cover?.from?.startsWith('product:')) hs.push(b.cover.from.slice(8).split('#')[0]);
  return hs;
}

/** Resolve a media ref to {job, file}. dir = _src/<brand>/<model or _brand>. */
function resolveRef(ref, dir, products) {
  if (ref.startsWith('cdn:')) {
    const name = ref.slice(4);
    const file = path.join(dir, name);
    return { file, job: { url: CDN + name, dest: file } };
  }
  if (ref.startsWith('product:')) {
    const [handle, idx] = ref.slice(8).split('#');
    const p = products[handle];
    if (!p) throw new Error(`No store data for ${handle}`);
    const img = p.images.nodes[+idx];
    if (!img) throw new Error(`${handle} has no image #${idx}`);
    const url = img.url.split('?')[0];
    const file = path.join(dir, path.basename(new URL(url).pathname));
    return { file, job: { url, dest: file }, storeAlt: img.altText };
  }
  if (ref.startsWith('raw:')) {
    const p = ref.slice(4);
    const file = path.join(dir, 'raw-' + safeName(path.basename(p)));
    return { file, job: { copyFrom: path.join(VRX_RAW, p), dest: file } };
  }
  if (ref.startsWith('lib:')) {
    const p = ref.slice(4);
    const file = path.join(dir, 'lib-' + safeName(path.basename(p)));
    return { file, job: { copyFrom: p, dest: file } };
  }
  throw new Error('Unknown media ref ' + ref);
}

/** Collect product data and every media job. Exported for tools/fetch-media.mjs. */
export async function collectFetchPlan({ refresh = false, log = console.log } = {}) {
  const products = await fetchProducts(allHandles(), { refresh, log });
  const jobs = [];
  const add = (ref, dir) => { if (!ref) return; const r = resolveRef(ref, dir, products); jobs.push(r.job); };
  for (const b of BRANDS) {
    const bdir = path.join(SRC, b.id, '_brand');
    add(b.cover?.from, bdir); add(b.logo?.light, bdir); add(b.logo?.dark, bdir);
    for (const m of b.models) {
      const mdir = path.join(SRC, b.id, m.id);
      const media = modelMedia(m, products);
      add(m.tile?.from || media[0]?.from, mdir);
      for (const x of media) { add(x.from, mdir); add(x.poster, mdir); }
    }
  }
  const seen = new Set();
  return { products, jobs: jobs.filter((j) => (seen.has(j.dest) ? false : seen.add(j.dest))) };
}

function modelMedia(m) { return m.media || []; }

// ---------------------------------------------------------------- text helpers
const ENT = { '&amp;': '&', '&nbsp;': ' ', '&#39;': "'", '&rsquo;': "'", '&lsquo;': "'", '&quot;': '"', '&ldquo;': '"', '&rdquo;': '"', '&times;': 'x', '&deg;': '°', '&ndash;': '–', '&mdash;': '—', '&lt;': '<', '&gt;': '>' };
const decode = (s) => s.replace(/&[a-z#0-9]+;/gi, (e) => ENT[e] ?? e);
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** House style: no em or en dashes, plain units, sentence case start. */
export function tidy(v) {
  if (v == null) return v;
  let s = String(v).trim();
  s = s.replace(/(\d)\s*[–—]\s*(\d)/g, '$1 to $2').replace(/\s[–—]\s/g, ', ').replace(/[–—]/g, ', ');
  s = s.replace(/\bn\/m\b/gi, 'Nm').replace(/(\d)W\b/g, '$1 W').replace(/(\d) ft H\b/g, '$1 ft high');
  s = s.replace(/(\d)G transverse \/ (\d)/, '$1G side to side, $2').replace(/G longitudinal/, 'G front to back');
  s = s.replace(/\s*\(Extended \+1 year available\)/i, ', extra year available');
  s = s.replace(/^~\s*/, 'About ').replace(/\s+/g, ' ');
  s = s.replace(/(\d+) degrees\/s/g, '$1°/s').replace(/(\d+) degrees\b/g, '$1°');
  s = s.replace(/(\d+) lb \/ (\d+) kg/g, '$1 lb ($2 kg)').replace(/(\d) W peak$/, '$1 W').replace(/(\d)V\b/g, '$1 V');
  s = s.replace(/^(\d)-axis \(([^)]+)\)$/, (m, n, a) => `${n} (${a.toLowerCase()})`).replace(/^(.*) are not included$/i, '$1');
  return /^[a-z][a-z0-9 ,.()-]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function sections(html) {
  const parts = html.split(/<h[2-4][^>]*>/i);
  return parts.slice(1).map((p) => {
    const end = p.search(/<\/h[2-4]>/i);
    return { title: text(p.slice(0, end)), html: p.slice(end) };
  });
}

// DOF spec table label -> [group, label]
const DOF_MAP = [
  [/^(degrees of freedom|axes)$/i, 'motion', 'Axes'],
  [/^motion type$/i, 'motion', 'Motion type'],
  [/^range of motion$/i, 'motion', 'Range of motion'],
  [/^speed$/i, 'motion', 'Speed'],
  [/^torque$/i, 'motion', 'Torque'],
  [/^acceleration$/i, 'motion', 'Acceleration'],
  [/^peak power$/i, 'power', 'Peak power'],
  [/^control unit$/i, 'power', 'Control unit'],
  [/^(max user weight|max driver weight)$/i, 'space', 'Max user weight', 'weight'],
  [/^(footprint|floor footprint)$/i, 'space', 'Footprint'],
  [/^shipping boxes$/i, 'delivery', 'Shipping boxes'],
  [/^build$/i, 'included', 'Frame'],
  [/^warranty$/i, 'delivery', 'Warranty'],
  [/^series$/i, null],
];

function dofSpecs(m, product, brand) {
  const html = product.descriptionHtml;
  const src = `store:/products/${product.handle}`;
  const specs = Object.fromEntries(GROUPS.map((g) => [g, []]));
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((r) => [...r[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => text(c[1])))
    .filter((r) => r.length === 2);
  const unmapped = [];
  for (const [label, value] of rows) {
    const hit = DOF_MAP.find(([re]) => re.test(label));
    if (!hit) { unmapped.push(label); continue; }
    const [, group, outLabel, flag] = hit;
    if (!group) continue;
    if (flag === 'weight' && !m.showWeight) continue; // DOF Pro: hidden (330 vs 440 lb conflict)
    specs[group].push({ label: outLabel, value: tidy(value), source: `${src} (spec table)` });
  }
  if (unmapped.length) console.log(`  note: ${m.id} unmapped spec rows: ${unmapped.join(', ')}`);

  // What's in the box
  const box = sections(html).find((s) => /in the box/i.test(s.title));
  if (box) {
    const bodyHtml = box.html;
    const items = [...bodyHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((x) => text(x[1])).filter((x) => x && !/warranty/i.test(x));
    const bodyText = text(bodyHtml);
    let inBox, notIncl;
    if (items.length) inBox = items.map((x, i) => (i && /^[A-Z][a-z]*([\s-]|$)/.test(x) ? x[0].toLowerCase() + x.slice(1) : x)).join('; ');
    else inBox = bodyText.split(/\.\s/)[0].replace(/\.$/, '');
    const ni = bodyText.match(/Not included[^:]*:\s*([^.]+)\./i) || bodyText.match(/([^.]*\bare not included)\./i);
    if (ni) notIncl = ni[1].trim().replace(/^A seat/, 'a seat');
    specs.included.unshift({ label: 'In the box', value: tidy(inBox), source: `${src} (What's in the box)` });
    if (notIncl) specs.included.push({ label: 'Not included', value: tidy(notIncl), source: `${src} (What's in the box)` });
    // Control unit from the box list when the table has no row for it
    if (!specs.power.some((s) => s.label === 'Control unit')) {
      const cu = items.find((x) => /control unit/i.test(x)) || (/control unit with USB/i.test(bodyText) ? '100-240 V control unit with USB' : null);
      if (cu) specs.power.push({ label: 'Control unit', value: '100-240 V, connects to your PC by USB', source: `${src} (What's in the box: ${cu})` });
    }
  }
  // Order motion rows the same way on every model
  const order = ['Axes', 'Motion type', 'Range of motion', 'Speed', 'Torque', 'Acceleration'];
  specs.motion.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label));

  const layout = brand.layouts[m.layout] || {};
  for (const g of GROUPS) {
    for (const s of layout[g] || []) specs[g].push({ ...s, source: s.source || `${src} (What's in the box)` });
    for (const s of brand.common[g] || []) specs[g].push(s);
  }
  // delivery: warranty and shipping boxes after the common lines
  const pull = (lbl) => { const i = specs.delivery.findIndex((s) => s.label === lbl); return i >= 0 ? specs.delivery.splice(i, 1)[0] : null; };
  const boxes = pull('Shipping boxes'), warranty = pull('Warranty');
  if (warranty) specs.delivery.push(warranty);
  if (boxes) specs.delivery.push(boxes);
  return specs;
}

function mergeSpecs(curated = {}, common = {}) {
  return Object.fromEntries(GROUPS.map((g) => {
    const own = curated[g] || [];
    const shared = (common[g] || []).filter((c) => !own.some((o) => o.label === c.label));
    return [g, [...own, ...shared].map((s) => ({ ...s, value: tidy(s.value) }))];
  }));
}

// ---------------------------------------------------------------- prices
const money = (a) => Number(a).toFixed(2);
function livePrice(handle, products) {
  const p = products[handle];
  if (!p) throw new Error('No store data for ' + handle);
  return { mode: 'live', handle, fallback: money(p.priceRange.minVariantPrice.amount), asOf: p._fetchedAt ? new Date(p._fetchedAt).toLocaleDateString('en-CA') : UPDATED };
}
function estimatePrice(key, label, est) {
  const it = est.items[key];
  if (!it) throw new Error('No estimate for ' + key);
  return { mode: 'estimate', amount: it.amount, label: label || est.label || 'Estimated', note: est.note };
}
const fmtUsd = (n) => '$' + Number(n).toLocaleString('en-US');

// ---------------------------------------------------------------- build
async function main() {
  const args = new Set(process.argv.slice(2));
  const withEst = args.has('--with-vrx-estimates');
  const force = args.has('--force-media');
  const est = withEst ? JSON.parse(fs.readFileSync(ESTIMATES_FILE, 'utf8')) : null;
  const t0 = Date.now();

  console.log('1/4 store data and raw media');
  const { products, jobs } = await collectFetchPlan({ refresh: args.has('--refresh'), log: (s) => console.log(s) });
  const got = await fetchMediaJobs(jobs, { log: (s) => console.log(s) });
  console.log(`    ${jobs.length} raw files (${got} new)`);

  for (const [h, p] of Object.entries(products)) if (p && !p.availableForSale) console.log(`  ! not available for sale today: ${h}`);

  console.log('2/4 web media');
  const used = new Set();
  const note = (abs) => used.add(path.resolve(abs));

  async function image(ref, dir, outBase, opts) {
    const r = resolveRef(ref.from, dir, products);
    const res = await buildImage(r.file, outBase, { ...opts, fit: ref.fit || opts.fit, bg: ref.bg, force });
    res.files.forEach((f) => note(path.join(ROOT, f.file)));
    const out = { type: 'image', src: rel(outBase), w: res.w, h: res.h, fit: ref.fit || opts.fit || 'cover', alt: ref.alt };
    if (ref.caption) out.caption = ref.caption;
    return out;
  }

  const brandsOut = [];
  for (const b of BRANDS) {
    const bdir = path.join(SRC, b.id, '_brand');
    const bout = path.join(MEDIA, b.id);
    // logo
    const lightSrc = resolveRef(b.logo.light, bdir, products).file;
    const darkSrc = resolveRef(b.logo.dark, bdir, products).file;
    const light = await buildLogo(lightSrc, path.join(bout, 'logo'), { svgMap: b.logo.recolor, pngTextFromX: b.logo.recolorPngTextFromX });
    const dark = await buildLogo(darkSrc, path.join(bout, 'logo-dark'), {});
    note(path.join(SHOWROOM, light.src)); note(path.join(SHOWROOM, dark.src));
    const cover = await image(b.cover, bdir, path.join(bout, 'cover'), { kind: 'tile' });

    const models = [];
    for (const m of b.models) {
      const mdir = path.join(SRC, b.id, m.id);
      const mout = path.join(bout, m.id);
      const mediaSrc = modelMedia(m, products);
      const tileRef = m.tile || mediaSrc[0];
      const tile = await image(tileRef, mdir, path.join(mout, 'tile'), { kind: 'tile' });
      const media = [];
      let n = 0;
      for (const x of mediaSrc) {
        if (x.type === 'video') {
          const r = resolveRef(x.from, mdir, products);
          const name = path.basename(r.file, '.mp4').replace(/^vrx\d-imotion-/, '');
          const dest = path.join(mout, name + '.mp4');
          const v = await buildVideo(r.file, dest, { force });
          note(dest);
          const poster = await image({ from: x.poster, fit: 'cover', alt: x.alt }, mdir, path.join(mout, 'poster-' + name.replace(/^loop-/, '')), { kind: 'gallery' });
          const vo = { type: 'video', src: rel(dest), poster: poster.src, w: v.w, h: v.h, caption: x.caption };
          if (x.alt) vo.alt = x.alt;
          media.push(vo);
        } else {
          n++;
          media.push(await image(x, mdir, path.join(mout, String(n).padStart(2, '0')), { kind: 'gallery' }));
        }
      }

      // specs
      let specs;
      if (b.id === 'dof') specs = dofSpecs(m, products[m.handle], b);
      else specs = mergeSpecs(m.specs, b.common);
      if (b.id === 'dof') for (const g of GROUPS) specs[g] = specs[g].map((s) => ({ ...s, value: tidy(s.value) }));

      // prices
      let price;
      if (m.handle) price = livePrice(m.handle, products);
      else if (withEst && m.price?.estimate) price = estimatePrice(m.price.estimate, m.price.estimateLabel, est);
      else price = { mode: 'quote' };

      if (withEst && (m.id === 'imotion' || m.id.startsWith('raceroom') || m.id === 'larger-rooms')) {
        const I = est.items;
        specs.software.push({
          label: 'Estimated license cost',
          value: `iRacing commercial about ${fmtUsd(I['iracing-commercial'].amount)} per simulator per year. Assetto Corsa commercial lifetime about ${fmtUsd(I['ac-commercial-lifetime'].amount)} per simulator, or ${fmtUsd(I['ac-commercial-pro-lifetime'].amount)} for PRO. An estimate from VRX's 2024 list price, not today's price; your written quote gives the actual amount.`,
          source: est.source,
        });
      }

      const variants = (m.variants || []).map((v) => {
        const vo = { id: v.id, name: v.name };
        if (v.handle) { vo.price = livePrice(v.handle, products); vo.storeUrl = `${STORE}/products/${v.handle}`; }
        else { vo.price = withEst && v.estimate ? estimatePrice(v.estimate, null, est) : { mode: 'quote' }; vo.storeUrl = v.storeUrl; }
        if (v.line) vo.line = tidy(v.line);
        if (v.note) vo.note = v.note;
        if (v.source) vo.source = v.source;
        return vo;
      });

      const mo = {
        id: m.id, name: m.name, fullName: m.fullName, status: m.status || 'live', line: tidy(m.line),
        series: m.series || null, use: m.use, commercial: m.commercial, tags: m.tags || [],
        price, tile, media, variants, specs,
        storeUrl: m.storeUrl || (m.handle ? `${STORE}/products/${m.handle}` : null),
        quoteUrl: m.quoteUrl || null,
        source: m.source || [m.handle && `store:/products/${m.handle}`, ...(m.variants || []).filter((v) => v.handle && v.handle !== m.handle).map((v) => `store:/products/${v.handle}`)].filter(Boolean).join('; ') + ` (Storefront API, read ${UPDATED})`,
      };
      models.push(mo);
      console.log(`    ${b.id}/${m.id}: ${media.length} media, price ${price.mode}`);
    }

    const live = models.filter((x) => x.status === 'live');
    const bo = {
      id: b.id, name: b.name, status: b.status, order: b.order,
      logo: { src: light.src, w: light.w, h: light.h, onDark: dark.src },
      tagline: tidy(b.tagline), about: tidy(b.about),
      use: ['venue', 'home'].filter((u) => live.some((x) => x.use.includes(u))),
      storeUrl: b.storeUrl, cover, models,
      source: b.aboutSource,
    };
    if (b.disclaimer) bo.disclaimer = b.disclaimer;
    brandsOut.push(bo);
  }

  const catalog = {
    updated: UPDATED,
    vrxEstimates: withEst,
    store: { domain: 'simdriveperformance.com', storefrontApi: 'https://simdriveperformance.com/api/2025-07/graphql.json' },
    filters: [{ id: 'all', label: 'All' }, { id: 'venue', label: 'For venues' }, { id: 'home', label: 'For home' }],
    specGroups: [
      { id: 'space', label: 'Space' }, { id: 'power', label: 'Power' }, { id: 'network', label: 'Network and PC' },
      { id: 'motion', label: 'Motion' }, { id: 'controls', label: 'Controls and displays' },
      { id: 'software', label: 'Software and licenses' }, { id: 'included', label: 'Included' },
      { id: 'delivery', label: 'Delivery and support' },
    ],
    brands: brandsOut.sort((a, b) => a.order - b.order),
  };
  saveManifest();

  console.log('3/4 catalog');
  fs.mkdirSync(SHOWROOM, { recursive: true });
  fs.writeFileSync(path.join(SHOWROOM, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');

  // prune media nothing points to
  let pruned = 0;
  const walk = (d) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
  for (const f of walk(MEDIA)) if (!used.has(path.resolve(f))) { fs.unlinkSync(f); pruned++; }
  const rmEmpty = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) rmEmpty(path.join(d, e.name)); if (d !== MEDIA && !fs.readdirSync(d).length) fs.rmdirSync(d); };
  if (fs.existsSync(MEDIA)) rmEmpty(MEDIA);
  console.log(`    wrote showroom/catalog.json (${withEst ? 'WITH VRX 2024 estimates (live since Tim\'s go, Dec 10 2026)' : 'quote-only VRX'}), pruned ${pruned} old media files, ${((Date.now() - t0) / 1000).toFixed(0)} s`);

  if (!args.has('--no-check')) {
    console.log('4/4 check');
    const { runCheck } = await import('./check.mjs');
    const ok = await runCheck();
    if (!ok) process.exitCode = 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
