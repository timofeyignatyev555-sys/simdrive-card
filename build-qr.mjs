// Build script: generates the two QR PNGs into /output.
// Run with:  node build-qr.mjs
import QRCode from "qrcode";
import { mkdirSync } from "node:fs";

// ============================================================
// EDIT ME: set this to the final hosted URL of the card page,
// then re-run `node build-qr.mjs` to regenerate output/qr-page.png
// ============================================================
const PAGE_URL = "https://card.simdriveperformance.com/";

// Contact data — must stay in sync with the CONTACT object in index.html.
const CONTACT = {
  firstName: "Tim",
  lastName: "Ignatyev",
  org: "Sim Drive Performance",
  title: "Owner",
  email: "tim@simdriveperformance.com",
  phone: "+19526495710",
  url: "https://simdriveperformance.com",
};

const vcard = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  `N:${CONTACT.lastName};${CONTACT.firstName};;;`,
  `FN:${CONTACT.firstName} ${CONTACT.lastName}`,
  `ORG:${CONTACT.org}`,
  `TITLE:${CONTACT.title}`,
  `TEL;TYPE=CELL,VOICE:${CONTACT.phone}`,
  `EMAIL;TYPE=INTERNET:${CONTACT.email}`,
  `URL:${CONTACT.url}`,
  "END:VCARD",
].join("\r\n") + "\r\n";

mkdirSync("output", { recursive: true });

// Black-on-white, quiet zone included — the most reliable combination for
// print and phone-camera scanning under trade-show lighting.
const opts = {
  width: 1200,
  margin: 4,
  errorCorrectionLevel: "M",
  color: { dark: "#000000", light: "#ffffff" },
};

await QRCode.toFile("output/qr-page.png", PAGE_URL, opts);
console.log(`output/qr-page.png  -> ${PAGE_URL}`);

await QRCode.toFile("output/qr-vcard.png", vcard, opts);
console.log(`output/qr-vcard.png -> embedded vCard (${vcard.length} chars, works fully offline)`);

// Compact SVG of the same vCard QR, for inlining into index.html's
// QR overlay. If the contact data changes, re-run this script and
// paste the new SVG over the one inside <div class="qr-box"> there.
const svg = await QRCode.toString(vcard, {
  type: "svg",
  errorCorrectionLevel: "M",
  margin: 0,
  color: { dark: "#000000", light: "#ffffff" },
});
const { writeFileSync } = await import("node:fs");
writeFileSync("output/qr-vcard.svg", svg);
console.log("output/qr-vcard.svg -> inline-able SVG of the vCard QR");
