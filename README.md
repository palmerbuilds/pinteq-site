# pinteq-site

**Live:** https://quote.pinteq.co — custom domain on the `pinteq-quote` Firebase Hosting site (project `pinteq-site-60a05`). Also https://pinteq-quote.web.app and https://pinteq-site-60a05.web.app.

Deploy with `./deploy.sh` — it publishes both Hosting targets (`default` and `app`). The config is
`firebase.json`; `public` is the repo root, with previews and config ignored.

The site for Pinteq. Static HTML, no build step.

## Preview

Open `index.html` directly, or:

```bash
python3 -m http.server 8080
# http://localhost:8080
```

## The panel build

`panel.html` is the narrative quote: a stainless front door with a live HMI, the door swings open
to the panel interior with BOM hotspots, then the printable quote. Assets in `assets/` are cropped
from the Figma export (door, HMI bezel, e-stop, disconnect, LEDs, interior); the Craft logo and
certification marks are deliberately excluded.

## The landing page

`index.html` is a router, not a brochure: three intentions above the fold, each with a time
promise.

1. **Quote** — a four-control inline estimator (job, size, I/O, drives) that renders an example
   quote; the full version is `first-quote.html`.
2. **Explore** — a 60-second process audit (five checkboxes, instant score) and six expandable
   layers: quote, sourcing, RFQ, catalog, audit, panel.
3. **Talk** — a message composer, not a form: prompt chips, a textarea, and a mailto or copy
   fallback.

Anchored sections carry `scroll-margin-top` so the sticky header never covers the heading.

## The demo

`demo.html` is a self-contained interactive model of multi-distributor sourcing: three
distributors, three offers per part, source rules, consolidation, margin and floor. No build
step, no data leaves the browser.

**Swapping in a prospect's data:** edit the `DISTRIBUTORS` and `PARTS` objects at the top of the
`<script>` block. Each part needs one offer per distributor (`cost`, `lead`, `stock`). Keep the
part ids, or add matching option entries.

**Honest status:** this is a working model of the feature, not the shipped app. The desktop app
currently stores one vendor per part; comparing offers per part is a schema change. The demo is
the spec for that change — do not present it as already shipping.

## The example quote

`first-quote.html` is the instant estimator: constrained inputs, example pricing (clearly labeled),
a readable BOM table, and a share link that carries the inputs so engineering, programming,
finance, and leadership see the same quote.

- No upload, no signup, no credit card, no download. The share link is the artifact.
- Example pricing is a deliberate fallback: the customer's costs replace it in the review.
- The band stays ±25% until data is actually shared.
- Three help tiers: automated, assisted review (±10%), engineered quote (±5%).

## The audit page

`audit.html` is the $750 fixed-scope quoting audit: what it is, what you get, who it's for, the
price and guarantee, the process, the report contents, and the FAQ. The CTA is a prefilled mailto
— swap it for a Cal.com link and a Stripe payment link when those exist.

The delivery kit (questions, data request, session agendas, report template, checklist) is
`../ops/audit-intake.md`.

## The RFQ loop

`rfq.html` simulates the buyer → rep → quote loop. The buyer flags lines above p75, the page
generates a prefilled rep link, the rep enters price / lead / stock, and the quote recalculates
with the band status updated.

- No backend, no email: the response lives in the browser (localStorage for the new-tab flow).
- The link carries the RFQ payload in the URL hash. A real version needs a small endpoint and a
  signed, expiring token — do not ship the client-only version as if responses are real.

## The rep inbox

`inbox.html` is the distributor side: every RFQ from every shop in one queue, with the same
price / lead / stock form. Responding updates the RFQ status and writes the offer back to the
buyer's quote (for the demo RFQ, via `localStorage`).

- Seeded with 5 RFQs across 4 shops; open, responded, and won states.
- No auth, no multi-user, no real email. A paid version needs accounts, permissions, and audit.
- `Reset demo` clears local storage and reseeds.

## The spec search

`catalog.html` turns one sentence ("3.5 hp VFD, 240V 3-phase, our suppliers") into a parsed spec
and searches the synthetic supplier catalog. It explains near misses instead of just ranking:
frame sizes, voltage mismatches, UL, lead times.

- Rule-based parser, 12 synthetic parts, heuristic fit score.
- VFDs carry rated FLA, enclosure, approvals and duty. The "add 12.5 A FLA" action re-sizes the
  search: 3 HP frames fall away, 5 HP frames become the fit. HP is a proxy; FLA is the spec.
- "Only my suppliers" scopes results to the three current distributors.
- No FLA, duty, or real spec database — the next data addition is amps.

## Deploy — Cloudflare Pages (recommended, free)

1. Push this folder to a GitHub repo (private is fine).
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Framework preset: **None**. Build command: empty. Output directory: `/`.
4. Custom domain: add `pinteq.co` and `www.pinteq.co` (redirect `www` → apex).
5. **Then delete the Cloud Run service and its DNS record.** The 500 dies with it.

## Deploy — Vercel

1. Import the repo, framework **Other**, no build command, output `.`
2. Add `pinteq.co` in Domains.
3. Note: the Hobby tier is for non-commercial projects; a business site should be Pro (~$20/mo).

## Before it goes live

- [ ] Swap the `mailto:` CTAs for a booking link (Cal.com or Calendly) when you have one.
- [ ] Confirm `matthew@pinteq.co` exists and forwards somewhere you read.
- [ ] Add an OG image (`og:image`) once there is a screenshot of the real app.
- [ ] Add analytics — Cloudflare Web Analytics or Plausible, one script tag.
- [ ] Check the page on a phone.
- [ ] Delete or archive the old Cloud Run service.

## Copy source

The approved copy lives in `../ops/site.md`. If the page and that file disagree, `ops/site.md`
wins until you change both.

## The quote card

The hero card is a stylized mock built in HTML — demo catalog, no client data. To change the
numbers, edit the `.qline`, `.qtotal`, and `.floor` values in `index.html`.
