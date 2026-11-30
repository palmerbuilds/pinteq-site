# Launch status

**Live:** https://quote.pinteq.co
**Also:** https://pinteq-quote.web.app · https://pinteq-site-60a05.web.app
**Firebase project:** `pinteq-site-60a05` · Firestore database `default` (nam5)
**Updated:** November 30, 2026

> **Pilot-ready, not public-launch-ready.** One external step remains: enabling Email Link auth in
> the Firebase console. Everything below that does not depend on it is live and verified.

## What is shipped

| Area | State |
|---|---|
| Quote record | Firestore, immutable snapshots, unguessable share IDs |
| Share links | `quote-document?q=<id>` — the customer sees the shop's price, not a recalculation |
| Documents | Quotation (4 printed pages), change order (2), BOM appendix |
| Numbers | `CQ-YYMM-XXX` and `CO-YYMM-XXX`, persisted across tabs |
| Customer paths | Change request, acceptance, both write-only and quote-scoped |
| Shop paths | Catalog CSV/XLSX import, shop settings/logo, quote history, magic-link account page (ready) |
| Security | Escaped output, get-only share reads, denied listing, restricted browser key, catalog validation |
| Legal | Privacy and terms pages (draft, counsel review pending) |
| A11y | Skip links, visible focus, reduced motion, cream-page contrast, 390px fit |
| Ops | Custom 404, security headers, first-party pageviews/errors, Firestore export |

## Verified evidence

- Shop quote **$15,342** → customer share link **$15,342** on a fresh browser.
- Quote listing returns **permission-denied**; get-by-id returns the quote.
- Catalog duplicate: **"Import 2 rows"**, catalog **2 parts**; 7.1 MB file rejected.
- Change request stored with quote number, name, email, message.
- Acceptance stored with title and total; quote link points to `accept.html?q=…`.
- Quotation and change order print at **4** and **2** pages.
- All 13 pages fit 390px; `/does-not-exist` returns **404**; headers present.
- Export: **14 quotes, 1 lead, 2 change requests** at the last run.

## The one blocker

Firebase Auth is uninitialized (`CONFIGURATION_NOT_FOUND`). The Identity Toolkit API has no
initialize method; it must be created in the console.

**Console → Authentication → Get started → Email/Password → enable Email link → Save.**

`account.html` is built and already reports "Sign-in is not configured yet" until this is done.
`firestore.rules.auth` is the target ruleset; copy it over `firestore.rules` after the flow is tested.

Then:

1. Add `quote.pinteq.co`, the two `web.app` domains, and localhost to authorized domains.
2. Wire magic-link sign-in and shop-scoped settings/catalog.
3. Change Firestore rules from public create to `request.auth != null` for quotes, leads, change
   requests, acceptances, and pageviews.
4. Keep customer reads by unguessable quote ID.

## Launch gates

- [ ] Email Link auth enabled; shop account flow tested.
- [ ] Authenticated writes; public create removed.
- [ ] Real email delivery (Resend/Postmark or Cloud Functions) for quote send and request notices.
- [ ] Shop inbox for leads, change requests, acceptances.
- [ ] Terms reviewed by counsel.
- [ ] One pilot shop; baseline time-to-quote and change-order time recorded.
- [ ] Backups scheduled and a restore tested.

## Operations

- **Deploy:** `./deploy.sh` (both Hosting targets).
- **Rules:** `firebase deploy --only firestore:rules`
- **Backup:** `FIREBASE_ACCESS_TOKEN=… node scripts/export-firestore.mjs backups/<date>`
  See `BACKUP.md`.
- **Smoke checks:** quote share, list denial, 404, headers, mobile 390px, lead and acceptance writes.

## Deliberately deferred

CRM, accounting, and ERP connectors are **not** built. The pilot names the system first; then the
export contract (`quote.issued`, `change_order.approved`, `quote.won`) and one connector follow.
The boundary: the document and the event are ours; the relationship, the ledger, and the build are
someone else's.
