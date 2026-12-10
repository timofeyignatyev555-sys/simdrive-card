# Showroom catalog spec (contract between the data build and the app)

The app (`showroom/app.js`) renders ONLY from `showroom/catalog.json`. Media lives under `showroom/media/`.
Paths in the catalog are relative to `showroom/`.

## Top level

```json
{
  "updated": "2026-12-09",
  "store": { "domain": "simdriveperformance.com", "storefrontApi": "https://simdriveperformance.com/api/2025-07/graphql.json" },
  "filters": [ {"id":"all","label":"All"}, {"id":"venue","label":"For venues"}, {"id":"home","label":"For home"} ],
  "specGroups": [
    {"id":"space","label":"Space"}, {"id":"power","label":"Power"}, {"id":"network","label":"Network and PC"},
    {"id":"motion","label":"Motion"}, {"id":"controls","label":"Controls and displays"},
    {"id":"software","label":"Software and licenses"}, {"id":"included","label":"Included"},
    {"id":"delivery","label":"Delivery and support"}
  ],
  "brands": [ Brand, ... ]
}
```

## Brand

```json
{
  "id": "vrx", "name": "VRX", "status": "live", "order": 1,
  "logo": { "src": "media/vrx/logo.svg | media/vrx/logo.png", "w": 600, "h": 160, "onDark": "media/vrx/logo-dark.png (optional)" },
  "tagline": "One short line.",
  "about": "Two short sentences max, facts only.",
  "use": ["venue","home"],
  "storeUrl": "https://simdriveperformance.com/pages/vrx",
  "cover": Image,
  "models": [ Model, ... ]
}
```
- `status`: `live` renders, `draft` never renders.
- `use` = union of its live models' `use`.

## Model

```json
{
  "id": "p3e", "name": "P3e", "fullName": "DOF Reality P3e 3-Axis Pro Motion Platform",
  "status": "live", "line": "One short line, facts only.",
  "series": "Pro" ,
  "use": ["venue","home"], "commercial": "yes | ask | no",
  "tags": ["Commercial line"],
  "price": Price,
  "tile": Image,
  "media": [ Image | Video, ... ],
  "variants": [ {"id":"racing","name":"Racing","price": Price, "storeUrl": "..."} ],
  "specs": { "space": [Spec,...], "power": [...], "network": [...], "motion": [...], "controls": [...], "software": [...], "included": [...], "delivery": [...] },
  "storeUrl": "https://simdriveperformance.com/products/<handle>",
  "quoteUrl": "https://simdriveperformance.com/pages/request-a-quote?product=commercial-project",
  "source": "where every fact came from (never shown)"
}
```

## Price (one of)

- `{"mode":"live","handle":"<shopify product handle>","fallback":"6945.99","asOf":"2026-12-09"}`: the app fetches today's price from the Storefront API (min variant price, availableForSale) and shows "Today's price $X" with a store link; offline or on error it shows "$X as of Dec 9".
- `{"mode":"quote"}`: shows "Quote only".
- `{"mode":"estimate","amount":12345,"label":"Estimated","note":"..."}`: shows "Estimated $12,345" plus the note (example number only). ONLY written into the catalog when the build runs with `--with-vrx-estimates` (source: `_private/vrx-estimates.json`, git-ignored). Without the flag, the same model gets `{"mode":"quote"}`.

## Image / Video

```json
{ "type":"image", "src":"media/dof/p3e/01", "w":1280, "h":853, "fit":"cover | contain", "alt":"...", "caption":"optional" }
{ "type":"video", "src":"media/vrx/imotion/loop-motion.mp4", "poster":"media/vrx/imotion/poster-motion", "w":1280, "h":720, "caption":"..." }
```
- Image `src` has NO extension and NO size. Files on disk: gallery images `<src>-800.webp` and `<src>-1280.webp`; tiles and covers `<src>-480.webp` and `<src>-960.webp`. `w`/`h` = the largest file's pixel size.
- `fit: contain` for cut-outs on white (DOF studio shots), `cover` for room/venue photos.
- Poster follows the image rule (`-800`/`-1280`).

## Spec

```json
{ "label": "Footprint", "value": "3 x 5 ft, 2 ft high (100 x 150 cm)", "source": "store:/products/dof-reality-p3e-3-axis-pro-motion-platform" }
```
- `value: null` renders "Confirmed in your quote".
- A group with no entries renders one line "Confirmed in your quote".

## Copy rules (checked by `tools/check.mjs`)
- No em dash (U+2014) or en dash used as a dash anywhere in strings. No word "maker". No revenue, ROI or pricing advice.
- Every value has a `source`. Facts only from the live store pages/product data or the brand's own writing.
- Never: DOF Pro max user weight (330 vs 440 lb conflict), VRX 10-week lead time, VRX 2-day install, VRX 5-year warranty, anything about VRX's plans or finances.
