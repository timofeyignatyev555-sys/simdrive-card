// Writes /sw.js from tools/sw.template.js with the precache list and a content hash.
// Precache = the card, the showroom shell, the catalog, fonts, icons, QR codes, the contact file,
// every brand logo, every model tile and the first gallery image of every model.
// Usage: node tools/build-sw.mjs   (run after build-card and build-catalog)
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shell = [
  "./", "index.html", "tim.vcf", "manifest.webmanifest",
  "assets/site.css", "assets/card.css", "assets/card.js", "assets/theme.js",
  "assets/icon.svg", "assets/icon-180.png", "assets/icon-512.png",
  "assets/qr/qr-card.svg", "assets/qr/qr-showroom.svg", "assets/qr/qr-vcard.svg",
  "fonts/archivo-latin-var.woff2",
  "showroom/", "showroom/index.html", "showroom/manifest.webmanifest", "showroom/app.js", "showroom/app.css", "showroom/catalog.json"
];
const media = [];
const catPath = join(root, "showroom/catalog.json");
if (existsSync(catPath)) {
  const cat = JSON.parse(readFileSync(catPath, "utf8"));
  for (const b of cat.brands || []) {
    if (b.status !== "live") continue;
    if (b.logo && b.logo.src) media.push("showroom/" + b.logo.src);
    for (const m of b.models || []) {
      if (m.status !== "live") continue;
      if (m.tile && m.tile.src) media.push(`showroom/${m.tile.src}-480.webp`);
      const first = (m.media || []).find((x) => x && x.type === "image");
      if (first) media.push(`showroom/${first.src}-800.webp`);
    }
  }
}
const list = [...new Set([...shell, ...media])];
const hash = createHash("sha256");
let bytes = 0;
for (const p of list) {
  const f = join(root, p.endsWith("/") ? p + "index.html" : p);
  if (!existsSync(f)) { console.error("missing precache file:", p); process.exit(1); }
  hash.update(readFileSync(f));
  bytes += statSync(f).size;
}
const version = hash.digest("hex").slice(0, 12);
const tpl = readFileSync(join(root, "tools/sw.template.js"), "utf8");
writeFileSync(join(root, "sw.js"), tpl.replace("__VERSION__", version).replace("__PRECACHE__", JSON.stringify(list, null, 2)));
console.log(`sw.js version ${version}: ${list.length} files, ${(bytes / 1024 / 1024).toFixed(2)} MB precached`);
