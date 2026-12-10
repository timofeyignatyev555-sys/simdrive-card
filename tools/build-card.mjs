// Builds everything that carries Tim's contact, from ONE source: card/contact.json
//   tim.vcf (served contact file, with a small logo photo)
//   assets/qr/qr-card.svg     -> card URL with ?s=1 (the scan flag)
//   assets/qr/qr-showroom.svg -> showroom URL
//   assets/qr/qr-vcard.svg    -> minimal vCard ("No signal": works with no internet)
//   assets/icon.svg, assets/icon-180.png, assets/icon-512.png
//   output/*.png (git-ignored print files)
// Then checks that index.html shows the same name, phone and email.
// Usage: node tools/build-card.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const c = JSON.parse(readFileSync(join(root, "card/contact.json"), "utf8"));
mkdirSync(join(root, "assets/qr"), { recursive: true });
mkdirSync(join(root, "output"), { recursive: true });

// ---------- monogram (icon + vCard photo) ----------
const mono = (size, radius) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${radius}" fill="#1c2630"/>
  <rect x="96" y="356" width="320" height="10" fill="#c0392b"/>
  <text x="256" y="318" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="210" letter-spacing="-6" fill="#ffffff">SD</text>
</svg>`;
writeFileSync(join(root, "assets/icon.svg"), mono(512, 112));
await sharp(Buffer.from(mono(512, 0))).resize(180, 180).png().toFile(join(root, "assets/icon-180.png"));
await sharp(Buffer.from(mono(512, 0))).resize(512, 512).png().toFile(join(root, "assets/icon-512.png"));
const photo = await sharp(Buffer.from(mono(512, 0))).resize(320, 320).jpeg({ quality: 82 }).toBuffer();

// ---------- vCard ----------
const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
function fold(line) {
  // RFC 6350 / 2426: lines longer than 75 octets are folded with CRLF + one space
  const out = [];
  let s = line;
  while (Buffer.byteLength(s, "utf8") > 75) { out.push(s.slice(0, 75)); s = " " + s.slice(75); }
  out.push(s);
  return out.join("\r\n");
}
const full = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  `N:${esc(c.lastName)};${esc(c.firstName)};;;`,
  `FN:${esc(c.firstName + " " + c.lastName)}`,
  `ORG:${esc(c.org)}`,
  `TITLE:${esc(c.title)}`,
  `TEL;TYPE=CELL,VOICE:${c.phone}`,
  `EMAIL;TYPE=INTERNET,WORK:${c.email}`,
  `item1.URL:${c.website}`,
  "item1.X-ABLabel:Store",
  `item2.URL:${c.showroomUrl}`,
  "item2.X-ABLabel:Showroom",
  `NOTE:${esc(c.note)}`,
  `PHOTO;ENCODING=b;TYPE=JPEG:${photo.toString("base64")}`,
  "END:VCARD"
].map(fold).join("\r\n") + "\r\n";
writeFileSync(join(root, "tim.vcf"), full);

const minimal = [
  "BEGIN:VCARD", "VERSION:3.0",
  `N:${c.lastName};${c.firstName};;;`, `FN:${c.firstName} ${c.lastName}`,
  `ORG:${c.org}`, `TITLE:${c.title}`,
  `TEL;TYPE=CELL:${c.phone}`, `EMAIL:${c.email}`, `URL:${c.website}`,
  "END:VCARD"
].join("\r\n");

// ---------- QR codes ----------
const scanUrl = c.cardUrl + "?s=1";
const qrs = [
  { name: "qr-card", text: scanUrl, ecl: "Q" },
  { name: "qr-showroom", text: c.showroomUrl, ecl: "Q" },
  { name: "qr-vcard", text: minimal, ecl: "M" }
];
for (const q of qrs) {
  const svg = await QRCode.toString(q.text, { type: "svg", errorCorrectionLevel: q.ecl, margin: 4, color: { dark: "#1c2630", light: "#ffffff" } });
  writeFileSync(join(root, `assets/qr/${q.name}.svg`), svg);
  await QRCode.toFile(join(root, `output/${q.name}.png`), q.text, { errorCorrectionLevel: q.ecl, margin: 4, width: 1200, color: { dark: "#1c2630", light: "#ffffff" } });
}

// ---------- read every QR back (proves it decodes to the right text) ----------
const jsQR = (await import("jsqr")).default;
for (const q of qrs) {
  const { data, info } = await sharp(join(root, `output/${q.name}.png`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const got = jsQR(new Uint8ClampedArray(data), info.width, info.height);
  if (!got || got.data.replace(/\r\n/g, "\n") !== q.text.replace(/\r\n/g, "\n")) {
    console.error(`QR ${q.name} does not decode to its text. Got:`, got && got.data);
    process.exit(1);
  }
}

// ---------- iPhone lock screen (1290 x 2796): name above, QR in the lower middle ----------
const qrSvg = await QRCode.toString(scanUrl, { type: "svg", errorCorrectionLevel: "Q", margin: 4, width: 820, color: { dark: "#1c2630", light: "#ffffff" } });
const qrPng = await sharp(Buffer.from(qrSvg)).resize(820, 820).png().toBuffer();
const lock = `<svg xmlns="http://www.w3.org/2000/svg" width="1290" height="2796" viewBox="0 0 1290 2796">
  <rect width="1290" height="2796" fill="#e9ecee"/>
  <rect x="195" y="1220" width="900" height="1080" rx="56" fill="#ffffff"/>
  <text x="645" y="1010" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="88" fill="#1c2630">${c.firstName} ${c.lastName}</text>
  <text x="645" y="1100" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="46" fill="#5b6772">${c.title}, ${c.org}</text>
  <text x="645" y="2230" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="44" fill="#5b6772">Scan to save my contact</text>
  <rect x="445" y="2380" width="400" height="8" fill="#c0392b"/>
</svg>`;
await sharp(Buffer.from(lock)).composite([{ input: qrPng, left: 235, top: 1300 }]).png().toFile(join(root, "output/lockscreen-iphone.png"));
{
  const { data, info } = await sharp(join(root, "output/lockscreen-iphone.png")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const got = jsQR(new Uint8ClampedArray(data), info.width, info.height);
  if (!got || got.data !== scanUrl) { console.error("lock screen QR does not decode:", got && got.data); process.exit(1); }
}

// ---------- consistency check ----------
const html = readFileSync(join(root, "index.html"), "utf8");
const must = [c.firstName, c.lastName, c.phoneShown, c.email, c.title];
const missing = must.filter((s) => !html.includes(s));
if (missing.length) { console.error("index.html is missing contact values:", missing); process.exit(1); }

console.log("tim.vcf bytes:", Buffer.byteLength(full), "| photo bytes:", photo.length);
console.log("QR card:", scanUrl);
console.log("QR showroom:", c.showroomUrl);
console.log("QR no-signal vCard chars:", minimal.length);
console.log("OK");
