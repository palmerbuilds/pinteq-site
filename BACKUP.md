# Backup and restore

The business record is Cloud Firestore: quotes, leads, change requests, and client errors.
The site code is in git; the data is not. Export it on a schedule and before any catalog or
pricing migration.

## Export

Use a Google OAuth access token with the `cloud-platform` scope.

```bash
FIREBASE_ACCESS_TOKEN="$(gcloud auth print-access-token)" \
  node scripts/export-firestore.mjs backups/2026-11-30
```

What it writes:

| File | Contents |
|---|---|
| `quotes.json` | Immutable quotation snapshots |
| `leads.json` | Landing-page inquiries |
| `change_requests.json` | Customer change requests |
| `client_errors.json` | Client-side error records |

The export prints counts only. The JSON contains customer names, emails, and messages — store it
encrypted and outside the repository. `backups/` is gitignored.

## Schedule

- Monthly.
- Before changing the catalog, pricing rules, or document templates.
- After a pilot milestone.

## Restore

- **Single quote:** open the Firestore console, create the `quotes/{id}` document, and paste the
  `fields` object from the JSON. Quote documents are create-only; this is a deliberate restore,
  not an edit.
- **Bulk:** Firestore managed export/import to a Cloud Storage bucket (requires billing), or a
  small Admin SDK script using a service account. The JSON export is the readable disaster
  fallback and the source for either path.
- **Verify:** compare the exported count with the console's document count before declaring a
  restore complete.

## Security

- Never commit a backup, a token, or a service-account key.
- Rotate the token after the export if it was created for one run.
- Backups contain personal data. Delete old copies on a defined schedule.
