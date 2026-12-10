# SimDrive card + showroom

Two pages on one small static site (GitHub Pages, repo `simdrive-card`, branch `master` is live):

- **Card**: https://card.simdriveperformance.com/ . Tim's digital business card. Scanning the expo QR (`?s=1`) opens the card and, on an iPhone, the "Create New Contact" sheet.
- **Showroom**: https://card.simdriveperformance.com/showroom/ . Private lineup for prospects: brand logos, filter (All / For venues / For home), model tiles, model sheet with swipe photos, videos and specs in 8 groups, live store prices, "My list", "Ask Tim about this".

No trackers, no backend, no cookies. Works offline after the first visit (service worker). Every page has `noindex`. The repo is PUBLIC: never commit dealer prices, supplier terms, price sheets, PDFs, docx or raw photo libraries.

## Where things live

| Path | What |
|---|---|
| `card/contact.json` | THE one contact source (name, title, phone, email, links). |
| `index.html`, `assets/card.*` | Card page. `AUTO_VCARD` in `assets/card.js` turns the iPhone auto contact sheet on or off. |
| `tim.vcf` | Built contact file (from `contact.json`). |
| `assets/qr/*.svg` | Built QR codes shown on the pages. |
| `showroom/index.html`, `app.js`, `app.css` | Showroom app. Renders only from `catalog.json`. |
| `showroom/catalog.json` | Built catalog (brands, models, prices, specs). Contract: `tools/CATALOG-SPEC.md`. |
| `showroom/media/` | Built web images and video loops. |
| `assets/site.css`, `assets/theme.js`, `fonts/` | Shared look (Archivo font, OFL). Looks: `alu` (light, default) and `pit` (dark). `?theme=pit` saves a look on one device. |
| `sw.js` | Built service worker (from `tools/sw.template.js`). |
| `_src/`, `_private/`, `output/`, `.tmp/` | Git-ignored: raw downloads, private numbers, print files, test screenshots. |

## Rebuild (after any change)

```
node tools/build-card.mjs        # tim.vcf, QR codes (read back to prove they scan), icons, iPhone lock screen in output/
node tools/build-catalog.mjs --with-vrx-estimates   # photos + catalog.json; the live site uses the flag since Dec 10 2026, see below
node tools/check.mjs             # fails on missing photos/alt text, em dashes, "maker", VRX numbers, DOF Pro weight
node tools/build-sw.mjs          # service worker, run LAST (it hashes everything it precaches)
node tools/shoot.mjs <plan.json> # optional: local server + headless Chrome screenshots into .tmp/shots
```

## Change Tim's details

Edit `card/contact.json`, update the same values in `index.html` (the build stops if they differ), then rebuild. Reprint anything made from `output/`.

## Add a brand (when a new supplier is signed)

1. Put its complete rigs in the Shopify store first (the showroom reads live prices from the store by product handle).
2. In the catalog build, add the brand (id, name, logo, tagline, about, store link) and its models, following `tools/CATALOG-SPEC.md`: `use` venue/home, `commercial` yes/ask/no, `price` `{mode:"live", handle}` or `{mode:"quote"}`, specs only from the store page or the brand's own writing, each with a `source`.
3. Rebuild, run `check.mjs`, look at the screenshots, publish.

## VRX prices (MAP risk)

VRX's MAP policy is zero tolerance on public channels. The VRX 2024 list figures live only in `_private/vrx-estimates.json` (never committed). The default build shows "Quote only" for every VRX model. `--with-vrx-estimates` writes "Estimated $X" into the public catalog. **Tim decided on Dec 10, 2026 to show them** ("go based off of 2024 price list for vrx but ... show that its estimated and not actual. only by quote where theyll still get real amount"), so the live build uses the flag: iMotion Entry/Mid/High-End, the mobile platform and the license costs show as estimates from the 2024 list, and RaceRooms stay "Quote only" (the 2024 list has no RaceRoom price). If VRX objects, rebuild without the flag, then `node tools/build-sw.mjs`, commit and push: every VRX price goes back to "Quote only".

## Publish

Work on a branch. Tim says yes, then merge to `master` and push. GitHub Pages rebuilds in about a minute. Check: card and showroom return 200, `curl -I https://card.simdriveperformance.com/tim.vcf` shows `text/vcard` (or `text/x-vcard`), one phone-size look at both pages. The printed QR from June (`https://card.simdriveperformance.com/`) keeps working; it just skips the auto contact sheet.

## Real-phone test (10 minutes, before an expo)

1. iPhone camera scan of the card QR: the page shows, the contact sheet opens by itself, "Create New Contact" saves name, company, title, phone, email, both links. If a download prompt shows instead, set `AUTO_VCARD = false`.
2. Same with Chrome as the iPhone's default browser.
3. Android Chrome: "Save contact", then Open, imports the contact.
4. Airplane mode after one visit: card and showroom still open.
5. "No signal" QR saves the contact with both phones offline.
