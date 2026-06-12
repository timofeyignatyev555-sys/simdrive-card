# C1 — Digital Contact Card (Sim Drive Performance)

Single-file digital business card for trade-show networking, plus two QR codes.

## Files

| File | Purpose |
|------|---------|
| `index.html` | The card. Fully self-contained — all CSS/JS inline, zero network calls. |
| `output/qr-page.png` | 1200×1200 QR encoding the hosted card URL. Print this on signage/cards. |
| `output/qr-vcard.png` | 1200×1200 QR encoding the full vCard. **Offline fallback** — scanning it saves the contact with no internet at all. |
| `build-qr.mjs` | Regenerates both QRs. Edit `PAGE_URL` at the top, then `node build-qr.mjs`. |

> The vCard contact data lives in **three places** that must stay in sync if you
> ever edit it: the `CONTACT` object in `index.html`, the one in `build-qr.mjs`,
> and the inline QR SVG in `index.html`'s overlay (regenerate with
> `node build-qr.mjs`, then paste `output/qr-vcard.svg` over the SVG inside
> `<div class="qr-box">`).

## Hosting — Option A: GitHub Pages (recommended — you already use it for IronForge)

1. Create a new **public** repo, e.g. `simdrive-card`, containing just `index.html`.
   ```
   cd ~/Projects/sim-drive/contact-card
   git init && git add index.html && git commit -m "Digital contact card"
   gh repo create simdrive-card --public --source . --push
   ```
2. On GitHub: **Settings → Pages → Source: Deploy from a branch → `master` / root → Save.**
   The card is now live at `https://<your-username>.github.io/simdrive-card/`.
3. **Point it at your real domain** (`card.simdriveperformance.com`):
   - In your DNS (GoDaddy, where simdriveperformance.com lives), add:
     - Type: `CNAME`, Name: `card`, Value: `<your-username>.github.io`, TTL: 1 hour
   - Back on GitHub: **Settings → Pages → Custom domain** → enter
     `card.simdriveperformance.com` → Save → wait for the DNS check, then tick
     **Enforce HTTPS** (cert issues automatically, can take ~15 min).
4. Update `PAGE_URL` in `build-qr.mjs` to `https://card.simdriveperformance.com/`,
   re-run `node build-qr.mjs`, and print the fresh `qr-page.png`.

## Hosting — Option B: Cloudflare Pages

1. Go to https://dash.cloudflare.com → **Workers & Pages → Create → Pages →
   Upload assets** (no git needed). Upload `index.html`. Name the project
   `simdrive-card` → it deploys to `https://simdrive-card.pages.dev`.
2. Custom domain: in the Pages project → **Custom domains → Set up a custom
   domain** → `card.simdriveperformance.com`.
   - If the domain's DNS is **on Cloudflare**, it adds the record automatically.
   - If DNS is on **GoDaddy**, Cloudflare shows you a CNAME to add there:
     Type `CNAME`, Name `card`, Value `simdrive-card.pages.dev`.
3. Update `PAGE_URL` in `build-qr.mjs` and re-run it, same as above.

### Subdomain vs. subpath

A subdomain (`card.simdriveperformance.com`) is the right call: it's one CNAME
record and the URL still visibly carries your store domain when a vendor scans
the QR. A subpath (`simdriveperformance.com/card`) would have to be served by
Shopify itself — Shopify can't proxy a path to an external static host, so
you'd be stuck rebuilding the card as a Shopify page and lose the
zero-tracking guarantee (Shopify injects its own analytics into store pages).

## Trade-show tips

- Print `qr-vcard.png` somewhere on your table as the no-signal backup — it
  needs zero internet on either phone.
- Test both QRs with iPhone **and** Android camera apps before the show.
- iPhone scans of the vCard QR open straight into "Add to Contacts"; Android
  behavior varies by camera app but all major ones handle `BEGIN:VCARD`.
