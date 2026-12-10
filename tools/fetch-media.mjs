// fetch-media.mjs: downloads product data and raw media into _src/ (git-ignored cache).
// Run alone:  node tools/fetch-media.mjs [--refresh]
// Used by:    tools/build-catalog.mjs (imports fetchAll)
//
// Product data: the store's public Storefront API (tokenless), one product per request,
// saved to _src/_products/<handle>.json. Media: the store CDN, saved to _src/<brand>/<model>/.
// A file already in _src/ is never downloaded again unless --refresh is passed
// (product data) or the file is deleted (media).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SRC = path.join(ROOT, '_src');
export const PRODUCTS_DIR = path.join(SRC, '_products');
export const STOREFRONT = 'https://simdriveperformance.com/api/2025-07/graphql.json';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PRODUCT_QUERY = `query($h:String!){ product(handle:$h){
  handle title vendor productType tags availableForSale onlineStoreUrl updatedAt
  descriptionHtml
  priceRange{ minVariantPrice{ amount currencyCode } maxVariantPrice{ amount } }
  variants(first:20){ nodes{ title availableForSale price{ amount } } }
  images(first:20){ nodes{ url width height altText } }
} }`;

async function storefront(query, variables, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(STOREFRONT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': UA, Accept: 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    if (res.status === 429 || res.status >= 500) { await sleep(3000 * (i + 1)); continue; }
    if (!res.ok) throw new Error(`Storefront HTTP ${res.status}`);
    const j = await res.json();
    if (j.errors) throw new Error('Storefront errors: ' + JSON.stringify(j.errors).slice(0, 300));
    return j.data;
  }
  throw new Error('Storefront: too many retries');
}

/** Fetch (or read cached) product data for each handle. Returns {handle: product|null}. */
export async function fetchProducts(handles, { refresh = false, log = console.log } = {}) {
  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });
  const out = {};
  for (const h of [...new Set(handles)]) {
    const file = path.join(PRODUCTS_DIR, `${h}.json`);
    if (!refresh && fs.existsSync(file)) { out[h] = JSON.parse(fs.readFileSync(file, 'utf8')); continue; }
    const data = await storefront(PRODUCT_QUERY, { h });
    if (!data.product) { log(`  ! product not found on the storefront: ${h}`); out[h] = null; continue; }
    data.product._fetchedAt = new Date().toISOString();
    fs.writeFileSync(file, JSON.stringify(data.product, null, 2));
    out[h] = data.product;
    log(`  product ${h}`);
    await sleep(350);
  }
  return out;
}

async function download(url, dest, { log = console.log } = {}) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return false;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: '*/*' } });
    if (res.status === 429 || res.status >= 500) { await sleep(2000 * (i + 1)); continue; }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    log(`  got ${path.relative(ROOT, dest)} (${(buf.length / 1024).toFixed(0)} KB)`);
    return true;
  }
  throw new Error(`Too many retries for ${url}`);
}

/**
 * Download every media job. A job is {url, dest} (dest absolute) or {copyFrom, dest}
 * for a file from a local library. Runs a few downloads at a time.
 */
export async function fetchMediaJobs(jobs, { log = console.log, concurrency = 4 } = {}) {
  let i = 0, got = 0;
  const worker = async () => {
    while (i < jobs.length) {
      const job = jobs[i++];
      if (job.copyFrom) {
        if (!fs.existsSync(job.dest)) {
          fs.mkdirSync(path.dirname(job.dest), { recursive: true });
          fs.copyFileSync(job.copyFrom, job.dest);
          log(`  copied ${path.relative(ROOT, job.dest)}`);
          got++;
        }
      } else if (await download(job.url, job.dest, { log })) got++;
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  return got;
}

/** Extension from a CDN url (without query). */
export function extOf(url) {
  return path.extname(new URL(url).pathname).toLowerCase() || '.bin';
}

// Standalone run: fetch everything the catalog source needs.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { collectFetchPlan } = await import('./build-catalog.mjs');
  const refresh = process.argv.includes('--refresh');
  const plan = await collectFetchPlan({ refresh });
  console.log(`fetch-media: ${plan.jobs.length} media files planned`);
  const got = await fetchMediaJobs(plan.jobs);
  console.log(`fetch-media: ${got} new files`);
}
