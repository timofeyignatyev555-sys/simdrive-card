// build-media.mjs: turns raw files in _src/ into web media in showroom/media/.
// Used by tools/build-catalog.mjs. Needs sharp (dev dependency) and ffmpeg/ffprobe on PATH.
//
// Images
//   gallery and posters: <base>-800.webp and <base>-1280.webp, aspect kept (never enlarged)
//   tiles and covers:    <base>-480.webp and <base>-960.webp, cropped 4:3
//   fit 'cover'   = photo: gallery keeps the frame; tile crops with position 'attention'
//   fit 'contain' = cut-out: flattened on its background (white unless bg is set), trimmed,
//                   then centered on a 3:2 (gallery) or 4:3 (tile) canvas with a small margin
//   webp q74 for photos, q82 for cut-outs; quality steps down until the file meets its budget.
//   Metadata is stripped (sharp's default), output is sRGB.
// Videos: copied when 2.5 MB or less, otherwise re-encoded with ffmpeg (crf 28, 720p, no audio).
// A manifest in _src/_build-manifest.json skips work whose source and recipe did not change.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SHOWROOM = path.join(ROOT, 'showroom');
export const MEDIA = path.join(SHOWROOM, 'media');
const MANIFEST = path.join(ROOT, '_src', '_build-manifest.json');
const RECIPE_VERSION = 3;

export const BUDGET = {
  tile480: 45 * 1024,
  tile960: 110 * 1024,
  gallery1280: 160 * 1024,
  gallery800: 90 * 1024,
  videoMax: 2.5 * 1024 * 1024,
};

let manifest = null;
function loadManifest() {
  if (!manifest) manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
  return manifest;
}
export function saveManifest() {
  if (manifest) fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1));
}
const hash = (o) => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 12);
function srcStamp(file) { const s = fs.statSync(file); return `${s.size}:${Math.round(s.mtimeMs)}`; }

/** Return cached result if every output exists and source + recipe are unchanged. */
function cached(key, src, recipe, outputs, force) {
  const m = loadManifest()[key];
  if (force || !m) return null;
  if (m.src !== srcStamp(src) || m.recipe !== hash({ ...recipe, v: RECIPE_VERSION })) return null;
  if (!outputs.every((f) => fs.existsSync(f))) return null;
  return m.result;
}
function remember(key, src, recipe, result) {
  loadManifest()[key] = { src: srcStamp(src), recipe: hash({ ...recipe, v: RECIPE_VERSION }), result };
}

/** Average color of the top rows (for studio photos on a gray sweep). */
async function edgeColor(src) {
  const img = sharp(src, { failOn: 'none' }).rotate().flatten({ background: '#FFFFFF' });
  const m = await img.metadata();
  const st = await img.extract({ left: 0, top: 0, width: m.width, height: Math.min(6, m.height) }).stats();
  return '#' + st.channels.slice(0, 3).map((c) => Math.round(c.mean).toString(16).padStart(2, '0')).join('');
}

/** Flatten on bg, trim the plain margin (unless trim is false), return {buf, w, h}. */
async function cutout(src, bg, trim = true) {
  let buf = await sharp(src, { failOn: 'none' }).rotate().flatten({ background: bg }).toColourspace('srgb').png().toBuffer();
  if (trim) try {
    const t = await sharp(buf).trim({ background: bg, threshold: 12 }).png().toBuffer({ resolveWithObject: true });
    if (t.info.width > 20 && t.info.height > 20) buf = t.data;
  } catch { /* nothing to trim */ }
  const m = await sharp(buf).metadata();
  return { buf, w: m.width, h: m.height };
}

/** Place a cut-out on a W x H canvas with margin, never enlarging past the source size. */
async function onCanvas(cut, W, H, bg, margin) {
  const maxW = Math.round(W * (1 - 2 * margin)), maxH = Math.round(H * (1 - 2 * margin));
  const scale = Math.min(maxW / cut.w, maxH / cut.h, 1);
  const w = Math.max(1, Math.round(cut.w * scale)), h = Math.max(1, Math.round(cut.h * scale));
  const inner = await sharp(cut.buf).resize(w, h).png().toBuffer();
  return sharp({ create: { width: W, height: H, channels: 3, background: bg } })
    .composite([{ input: inner, left: Math.round((W - w) / 2), top: Math.round((H - h) / 2) }]);
}

async function writeWebp(pipeline, file, quality, budget) {
  let q = quality, info;
  const input = await pipeline.png().toBuffer();
  for (;;) {
    info = await sharp(input).webp({ quality: q, effort: 5, smartSubsample: true }).toFile(file);
    if (!budget || info.size <= budget || q <= 46) break;
    q -= 6;
  }
  return { file, bytes: info.size, w: info.width, h: info.height, quality: q };
}

/**
 * Build one image.
 * kind 'gallery' (also posters) or 'tile' (also covers). base = absolute output path without suffix.
 * Returns {w, h, files:[{file,bytes,w,h,quality}]} where w/h are the largest file's size.
 */
export async function buildImage(src, base, { kind, fit = 'cover', bg, force = false } = {}) {
  const auto = bg === 'auto';
  const background = auto ? await edgeColor(src) : bg || '#FFFFFF';
  const isContain = fit === 'contain';
  const pad = auto ? 0 : 1;
  const sizes = kind === 'tile' ? [480, 960] : [800, 1280];
  const outputs = sizes.map((s) => `${base}-${s}.webp`);
  const recipe = { kind, fit, background, sizes };
  const key = path.relative(ROOT, base).replace(/\\/g, '/');
  const hit = cached(key, src, recipe, outputs, force);
  if (hit) return hit;

  fs.mkdirSync(path.dirname(base), { recursive: true });
  const quality = isContain ? 82 : 74;
  const files = [];
  if (kind === 'tile') {
    const cut = isContain ? await cutout(src, background, !auto) : null;
    for (const s of sizes) {
      const W = s, H = Math.round((s * 3) / 4);
      const pipe = isContain
        ? await onCanvas(cut, W, H, background, 0.07 * pad)
        : sharp(src, { failOn: 'none' }).rotate().flatten({ background }).toColourspace('srgb').resize(W, H, { fit: 'cover', position: 'attention' });
      files.push(await writeWebp(pipe, `${base}-${s}.webp`, quality, s === 480 ? BUDGET.tile480 : BUDGET.tile960));
    }
  } else {
    const cut = isContain ? await cutout(src, background, !auto) : null;
    const meta = isContain ? null : await sharp(src, { failOn: 'none' }).rotate().metadata();
    for (const s of sizes) {
      let pipe;
      if (isContain) {
        // 3:2 canvas, at most as wide as the trimmed cut-out allows (no enlargement of the canvas)
        const W = Math.min(s, Math.max(cut.w, Math.round((cut.h * 3) / 2)));
        const H = Math.round((W * 2) / 3);
        pipe = await onCanvas(cut, W, H, background, 0.05 * pad);
      } else {
        const W = Math.min(s, meta.autoOrient?.width || meta.width);
        pipe = sharp(src, { failOn: 'none' }).rotate().flatten({ background }).toColourspace('srgb').resize({ width: W, withoutEnlargement: true });
      }
      files.push(await writeWebp(pipe, `${base}-${s}.webp`, quality, s === 1280 ? BUDGET.gallery1280 : BUDGET.gallery800));
    }
  }
  const big = files[files.length - 1];
  const result = { w: big.w, h: big.h, files: files.map((f) => ({ file: path.relative(ROOT, f.file).replace(/\\/g, '/'), bytes: f.bytes, w: f.w, h: f.h, quality: f.quality })) };
  remember(key, src, recipe, result);
  return result;
}

function probe(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  const [w, h] = out.trim().split(',').map(Number);
  return { w, h };
}

/** Copy or re-encode a video. Returns {w, h, bytes, reencoded}. */
export async function buildVideo(src, dest, { force = false } = {}) {
  const key = path.relative(ROOT, dest).replace(/\\/g, '/');
  const recipe = { video: true, max: BUDGET.videoMax };
  const hit = cached(key, src, recipe, [dest], force);
  if (hit) return hit;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  let reencoded = false;
  if (fs.statSync(src).size <= BUDGET.videoMax) fs.copyFileSync(src, dest);
  else {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-vf', 'scale=-2:720', '-an', '-movflags', '+faststart', '-pix_fmt', 'yuv420p', dest]);
    reencoded = true;
  }
  const { w, h } = probe(dest);
  const result = { w, h, bytes: fs.statSync(dest).size, reencoded };
  remember(key, src, recipe, result);
  return result;
}

/**
 * Build a logo. Raster sources become a trimmed palette PNG (max 640 px wide);
 * SVG sources are copied. Optional recolor:
 *   svgMap {from: to} replaces fill colors in an SVG,
 *   pngTextFromX (0..1) turns light pixels right of that x into dark ink (wordmark beside a badge).
 * Returns {src (relative to showroom), w, h, bytes}.
 */
export async function buildLogo(srcFile, destNoExt, { svgMap, pngTextFromX, ink = '#111214' } = {}) {
  fs.mkdirSync(path.dirname(destNoExt), { recursive: true });
  if (srcFile.toLowerCase().endsWith('.svg')) {
    let svg = fs.readFileSync(srcFile, 'utf8');
    for (const [from, to] of Object.entries(svgMap || {})) {
      const re = new RegExp(`fill="${from.replace(/[#]/g, '\\#')}"`, 'gi');
      svg = svg.replace(re, `fill="${to}"`);
    }
    const dest = destNoExt + '.svg';
    fs.writeFileSync(dest, svg);
    const vb = svg.match(/viewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)"/);
    return { src: path.relative(SHOWROOM, dest).replace(/\\/g, '/'), w: Math.round(+vb[1]), h: Math.round(+vb[2]), bytes: fs.statSync(dest).size };
  }
  let img = sharp(srcFile).ensureAlpha().trim({ threshold: 1 });
  let { data, info } = await img.resize({ width: 640, withoutEnlargement: true }).raw().toBuffer({ resolveWithObject: true });
  if (pngTextFromX != null) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(ink.slice(i, i + 2), 16));
    const x0 = Math.round(info.width * pngTextFromX);
    for (let y = 0; y < info.height; y++) for (let x = x0; x < info.width; x++) {
      const p = (y * info.width + x) * 4;
      if (data[p + 3] > 0 && data[p] > 150 && data[p + 1] > 150 && data[p + 2] > 150) { data[p] = r; data[p + 1] = g; data[p + 2] = b; }
    }
  }
  const dest = destNoExt + '.png';
  const out = await sharp(data, { raw: info }).png({ palette: true, colours: 256, quality: 100, effort: 10 }).toFile(dest);
  return { src: path.relative(SHOWROOM, dest).replace(/\\/g, '/'), w: out.width, h: out.height, bytes: out.size };
}
