// check.mjs: validates showroom/catalog.json and showroom/media/ against tools/CATALOG-SPEC.md.
//   node tools/check.mjs          exit code 1 on any failure
// Fails on: missing media file, missing alt, em or en dash in any string, the word "maker",
// a live model with fewer than 2 media items, an empty `use`, a spec with no source,
// a VRX estimate number anywhere in showroom/ (text files) when the catalog was built without
// --with-vrx-estimates, a DOF Pro weight line, banned VRX claims, w/h that do not match the file,
// a tile over 45 KB, a 1280 gallery image over 160 KB, or showroom/media over 45 MB.
// Prints counts per brand, total media size and the largest files.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOWROOM = path.join(ROOT, 'showroom');
const MEDIA = path.join(SHOWROOM, 'media');
const KB = 1024, MB = 1024 * 1024;
const LIMITS = { tile480: 45 * KB, gallery1280: 160 * KB, galleryAvg: 110 * KB, total: 45 * MB };

// VRX 2024 list figures that must never ship without the flag ("1500" only in a price context,
// because DOF lists 1500 W peak power).
const ESTIMATE_PATTERNS = [
  /\b44,?095\b/, /\b52,?970\b/, /\b94,?495\b/, /\b8,?085\b/, /\b2,?095\b/, /\b4,?450\b/,
  /\$\s?1,?500\b/, /"amount"\s*:\s*1500\b/, /"mode"\s*:\s*"estimate"/,
];
const VRX_BANNED = [/\b10[- ]?weeks?\b/i, /\bten[- ]weeks?\b/i, /\b2[- ]day install/i, /\btwo[- ]day install/i, /\b5[- ]year warranty/i, /\bfive[- ]year warranty/i];
const ANY_BANNED = [/\bviper\b/i, /\bprofessional series\b/i, /\bpro series\b/i];

export async function runCheck({ quiet = false } = {}) {
  const errors = [], warnings = [];
  const err = (m) => errors.push(m), warn = (m) => warnings.push(m);
  const file = path.join(SHOWROOM, 'catalog.json');
  if (!fs.existsSync(file)) { console.log('check: showroom/catalog.json is missing'); return false; }
  const cat = JSON.parse(fs.readFileSync(file, 'utf8'));

  // ---- strings: dashes, "maker", banned claims
  const walk = (o, p, fn) => {
    if (typeof o === 'string') fn(o, p);
    else if (Array.isArray(o)) o.forEach((v, i) => walk(v, `${p}[${i}]`, fn));
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, p ? `${p}.${k}` : k, fn);
  };
  walk(cat, '', (s, p) => {
    if (/—/.test(s)) err(`em dash at ${p}: "${s.slice(0, 80)}"`);
    if (/–/.test(s)) err(`en dash at ${p}: "${s.slice(0, 80)}"`);
    if (/\bmakers?\b/i.test(s)) err(`the word "maker" at ${p}`);
    for (const re of ANY_BANNED) if (re.test(s) && !p.endsWith('.source')) err(`banned name ${re} at ${p}`);
  });

  // ---- media helpers
  const exists = (r) => fs.existsSync(path.join(SHOWROOM, r));
  const sizeOf = (r) => fs.statSync(path.join(SHOWROOM, r)).size;
  const imgChecks = [];
  function checkImage(img, where, kind) {
    if (!img || typeof img !== 'object') return err(`${where}: missing image`);
    if (!img.alt || !String(img.alt).trim()) err(`${where}: missing alt`);
    if (!['cover', 'contain'].includes(img.fit)) err(`${where}: fit must be cover or contain`);
    if (/\.(webp|png|jpe?g)$/i.test(img.src) || /-(480|960|800|1280)$/.test(img.src)) err(`${where}: src must have no extension or size`);
    const sizes = kind === 'tile' ? [480, 960] : [800, 1280];
    for (const s of sizes) if (!exists(`${img.src}-${s}.webp`)) err(`${where}: missing file ${img.src}-${s}.webp`);
    const big = `${img.src}-${sizes[1]}.webp`;
    if (exists(big)) imgChecks.push(sharp(path.join(SHOWROOM, big)).metadata().then((m) => {
      if (img.w !== undefined && (m.width !== img.w || m.height !== img.h)) err(`${where}: w/h ${img.w}x${img.h} do not match ${big} (${m.width}x${m.height})`);
    }));
    if (kind === 'tile' && exists(`${img.src}-480.webp`) && sizeOf(`${img.src}-480.webp`) > LIMITS.tile480) err(`${where}: tile ${img.src}-480.webp is ${(sizeOf(`${img.src}-480.webp`) / KB).toFixed(0)} KB (limit 45)`);
    if (kind === 'gallery' && exists(big) && sizeOf(big) > LIMITS.gallery1280) err(`${where}: ${big} is ${(sizeOf(big) / KB).toFixed(0)} KB (limit 160)`);
  }

  const report = [];
  const seenIds = new Set();
  for (const b of cat.brands || []) {
    const bw = `brand ${b.id}`;
    if (seenIds.has(b.id)) err(`${bw}: duplicate id`); seenIds.add(b.id);
    if (!b.logo?.src || !exists(b.logo.src)) err(`${bw}: logo file missing`);
    if (b.logo?.onDark && !exists(b.logo.onDark)) err(`${bw}: onDark logo file missing`);
    if (!b.logo?.w || !b.logo?.h) err(`${bw}: logo w/h missing`);
    checkImage(b.cover, `${bw} cover`, 'tile');
    const liveModels = (b.models || []).filter((m) => m.status === 'live');
    const union = ['venue', 'home'].filter((u) => liveModels.some((m) => (m.use || []).includes(u)));
    if (JSON.stringify(union) !== JSON.stringify(b.use)) err(`${bw}: use ${JSON.stringify(b.use)} is not the union of its live models ${JSON.stringify(union)}`);
    let nImg = 0, nVid = 0;
    const mids = new Set();
    for (const m of b.models || []) {
      const w = `${b.id}/${m.id}`;
      if (mids.has(m.id)) err(`${w}: duplicate model id`); mids.add(m.id);
      if (!Array.isArray(m.use) || !m.use.length) err(`${w}: empty use`);
      if (!['yes', 'ask', 'no'].includes(m.commercial)) err(`${w}: commercial must be yes, ask or no`);
      if (m.status === 'live' && (m.media || []).length < 2) err(`${w}: live model with fewer than 2 media items`);
      checkImage(m.tile, `${w} tile`, 'tile');
      for (const [i, x] of (m.media || []).entries()) {
        if (x.type === 'video') {
          nVid++;
          if (!exists(x.src)) err(`${w} media[${i}]: missing video ${x.src}`);
          if (!x.w || !x.h) err(`${w} media[${i}]: video w/h missing`);
          checkImage({ src: x.poster, w: undefined, h: undefined, alt: x.alt || x.caption, fit: 'cover' }, `${w} media[${i}] poster`, 'poster');
        } else { nImg++; checkImage(x, `${w} media[${i}]`, 'gallery'); }
      }
      // price
      const checkPrice = (pr, where) => {
        if (!pr || !['live', 'quote', 'estimate'].includes(pr.mode)) return err(`${where}: bad price`);
        if (pr.mode === 'live' && (!pr.handle || !pr.fallback || !pr.asOf)) err(`${where}: live price needs handle, fallback, asOf`);
        if (pr.mode === 'estimate' && !cat.vrxEstimates) err(`${where}: estimate price in a build without --with-vrx-estimates`);
        if (pr.mode === 'estimate' && b.id !== 'vrx') err(`${where}: estimates are for VRX only`);
      };
      checkPrice(m.price, `${w} price`);
      for (const v of m.variants || []) { if (!v.id || !v.name) err(`${w} variant: id and name needed`); checkPrice(v.price, `${w} variant ${v.id}`); }
      // specs
      for (const g of (cat.specGroups || []).map((x) => x.id)) {
        if (!Array.isArray(m.specs?.[g])) { err(`${w}: spec group ${g} missing (use [])`); continue; }
        for (const s of m.specs[g]) {
          if (!s.label) err(`${w} ${g}: spec without label`);
          if (!s.source) err(`${w} ${g} "${s.label}": no source`);
          if (s.value !== null && typeof s.value !== 'string') err(`${w} ${g} "${s.label}": value must be a string or null`);
        }
      }
      // DOF Pro weight
      if (b.id === 'dof' && /^p[2346]e$/.test(m.id)) { // the P platforms (330 vs 440 lb conflict); the MP2e 220 lb limit is allowed
        walk(m, '', (s, p) => {
          if (p.endsWith('source')) return;
          if (/\b(330|440)\s*lb\b|\b(150|200)\s*kg\b/i.test(s)) err(`${w}: Pro weight figure at ${p}`);
        });
        for (const g of Object.keys(m.specs || {})) for (const s of m.specs[g]) if (/weight/i.test(s.label)) err(`${w}: Pro weight line "${s.label}"`);
      }
      if (b.id === 'vrx') walk(m, '', (s, p) => { for (const re of VRX_BANNED) if (re.test(s)) err(`${w}: banned VRX claim ${re} at ${p}`); });
    }
    if (b.id === 'vrx') walk({ tagline: b.tagline, about: b.about, disclaimer: b.disclaimer }, '', (s, p) => { for (const re of VRX_BANNED) if (re.test(s)) err(`vrx: banned VRX claim at ${p}`); });
    report.push({ id: b.id, models: (b.models || []).length, live: liveModels.length, images: nImg, videos: nVid });
  }
  await Promise.all(imgChecks);

  // ---- VRX estimate numbers in any text file under showroom/
  if (!cat.vrxEstimates) {
    const textFiles = [];
    const walkFs = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walkFs(f); else if (/\.(json|js|mjs|html|css|txt|md|svg|webmanifest|xml)$/i.test(e.name)) textFiles.push(f); } };
    walkFs(SHOWROOM);
    for (const f of textFiles) {
      const t = fs.readFileSync(f, 'utf8');
      for (const re of ESTIMATE_PATTERNS) if (re.test(t)) err(`VRX estimate pattern ${re} found in ${path.relative(ROOT, f)} (build without --with-vrx-estimates)`);
    }
  } else warn('catalog has VRX 2024 estimates (Tim\'s go, Dec 10 2026: shown as Estimated, the quote gives the actual amount). Build without --with-vrx-estimates to go back to Quote only.');

  // ---- the 3D room page: copy rules in its own text, and its size
  for (const f of ['3d/index.html', '3d/map.json']) {
    const p = path.join(ROOT, f); if (!fs.existsSync(p)) continue;
    const t = fs.readFileSync(p, 'utf8');
    if (/[\u2014\u2013]/.test(t)) err(`${f}: dash character (use a comma, colon or full stop)`);
    if (/maker/i.test(t)) err(`${f}: the word "maker"`);
  }
  { let bytes = 0; for (const f of ['3d/index.html', '3d/room.js', '3d/map.json']) { const p = path.join(ROOT, f); if (fs.existsSync(p)) bytes += fs.statSync(p).size; } if (bytes > 1.5 * MB) err(`3d code is ${(bytes / MB).toFixed(2)} MB (limit 1.5)`); }

  // ---- media budget and report
  const all = [];
  const walkM = (d) => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walkM(f); else all.push({ f, size: fs.statSync(f).size }); } };
  walkM(MEDIA);
  const total = all.reduce((a, x) => a + x.size, 0);
  if (total > LIMITS.total) err(`showroom/media is ${(total / MB).toFixed(1)} MB (limit 45)`);
  const g1280 = all.filter((x) => /-1280\.webp$/.test(x.f));
  const avg = g1280.length ? g1280.reduce((a, x) => a + x.size, 0) / g1280.length : 0;
  if (avg > LIMITS.galleryAvg) warn(`gallery 1280 average is ${(avg / KB).toFixed(0)} KB (target 110)`);
  const t480 = all.filter((x) => /-480\.webp$/.test(x.f));
  const t960 = all.filter((x) => /-960\.webp$/.test(x.f));
  const referenced = new Set();
  walk(cat, '', (s) => { if (/^media\//.test(s)) referenced.add(s); });

  if (!quiet) {
    console.log('check report');
    for (const r of report) console.log(`  ${r.id.padEnd(11)} ${String(r.live).padStart(2)} live models, ${String(r.images).padStart(3)} images, ${r.videos} videos`);
    console.log(`  media: ${all.length} files, ${(total / MB).toFixed(2)} MB total; tiles-480 max ${(Math.max(0, ...t480.map((x) => x.size)) / KB).toFixed(0)} KB, tiles-960 max ${(Math.max(0, ...t960.map((x) => x.size)) / KB).toFixed(0)} KB; gallery-1280 avg ${(avg / KB).toFixed(0)} KB, max ${(Math.max(0, ...g1280.map((x) => x.size)) / KB).toFixed(0)} KB`);
    console.log('  largest files:');
    for (const x of all.sort((a, b) => b.size - a.size).slice(0, 8)) console.log(`    ${(x.size / KB).toFixed(0).padStart(6)} KB  ${path.relative(SHOWROOM, x.f).replace(/\\/g, '/')}`);
    for (const w of warnings) console.log('  warning: ' + w);
    if (errors.length) { console.log(`  FAILED: ${errors.length} problem(s)`); for (const e of errors.slice(0, 60)) console.log('    - ' + e); if (errors.length > 60) console.log(`    ... ${errors.length - 60} more`); }
    else console.log('  PASSED');
  }
  return errors.length === 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCheck().then((ok) => { process.exitCode = ok ? 0 : 1; });
}
