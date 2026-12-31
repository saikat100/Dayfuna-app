# Pre-submission checklist

Status words: **DONE** (by Claude, verified), **OWNER-TODO** (only you or the client can do it), **BLOCKED** (cannot proceed until something else is fixed).

## Account and console

| Item | Status | Where |
|---|---|---|
| Apple Developer Program membership, paid (client's Individual account, Team ID 27B3RZQ3N3) | DONE | `01` |
| Publisher name "Abu Nabi" | DONE (confirmed by the owner) | `01` |
| Developer has access to the client's account (Users and Access role, or the client's Apple ID in Xcode) | DONE on this Mac (Xcode signed in); OWNER-TODO if another developer needs access | `01` |
| Free Apps agreement active (Account Holder only) | OWNER-TODO (client) | `01` |
| Bundle id `com.dayfuna.dayfuna` registered (automatic signing can create it) | OWNER-TODO / see the signing result in the final report | `02` |
| App record created (SKU, language, bundle id) | OWNER-TODO | `02` |
| Category Travel, secondary Lifestyle, price Free, countries | OWNER-TODO | `03` |
| App Privacy label published (8 types, App Functionality, no tracking) | OWNER-TODO (answers ready) | `04` |
| Age rating answered honestly (UGC and chat = yes) | OWNER-TODO (answers ready) | `05` |
| Content rights, export compliance, Advertising ID = No | OWNER-TODO (answers ready) | `05` |

## The app (repo)

| Item | Status |
|---|---|
| iPhone + iPad (`TARGETED_DEVICE_FAMILY = "1,2"`), build 2.0.0 (101) as distributed; iPad 13-inch screenshots required | DONE (set in Xcode) |
| Signing team `27B3RZQ3N3`, automatic signing in the Xcode project | DONE |
| Version 1.0.0 / build 1 consistent in Xcode, Gradle, package.json, env.ts | DONE (preflight) |
| Release API URL is `https://dayfuna.com/api/v1`; no localhost/10.0.2.2 outside `__DEV__` | DONE |
| Dev menu (Design gallery) only under `__DEV__`; no `console.log`; no placeholder or "coming soon" text shown to users | DONE (grep clean) |
| No analytics, ads, tracking or attribution SDK; no location | DONE |
| Camera and photo purpose strings specific; no unused permission strings | DONE |
| In-app Support, Terms, Privacy, Delete account, Report, Block reachable | DONE (Account, Settings, About, conversation menu) |
| ATS: `NSAllowsArbitraryLoads` false; local networking only | DONE (documented) |
| `ITSAppUsesNonExemptEncryption` false; launch screen; icon 1024 RGB, no alpha | DONE |
| Privacy manifest matches real SDK use (re-checked against current node_modules manifests) | DONE |
| Release archive signs and uploads with the team | OWNER-TODO: run `scripts/release/ios-archive.sh` (`06`) |
| tsc, lint, jest, both release JS bundles | DONE |

## Production

| Item | Status |
|---|---|
| Backend deployed with migrations (`/services`, `/services/cities`, `/reports` work) | **BLOCKED / OWNER-TODO**: `PRODUCTION-BLOCKERS.md` |
| Real listings with real photos in production (banners currently point at `picsum.photos` stock) | OWNER-TODO |
| Reviewer guest, reviewer host (one active listing), disposable guest for the deletion test, all tested on a phone | OWNER-TODO |
| Server and reviewer accounts stay up during review | OWNER-TODO |
| Moderation: someone checks reports (`GET /admin/reports?status=OPEN`) daily | OWNER-TODO (client) |

## Website (Apple opens these URLs)

| Item | Status |
|---|---|
| `/delete-account` page, Terms "Content and conduct", Privacy mobile/processors/retention, footer link | DONE in the working tree (uncommitted); `tsc` and `npm run build` pass |
| Review, commit, push and deploy the web changes | OWNER-TODO (`WEB-CHANGES.md`) |
| Remove "Draft: pending legal review" from Terms and Privacy | OWNER-TODO (client's legal decision) |
| `/privacy`, `/terms`, `/contact`, `/delete-account` open in a browser as real pages | OWNER-TODO after deploy |
| `support@dayfuna.com` is a monitored mailbox | OWNER-TODO (client) |

## Store content

| Item | Status |
|---|---|
| Name, subtitle, promotional text, description, keywords, what's new, URLs inside limits | DONE (`./char-limits-check.sh`) |
| Copyright line `2026 Abu Nabi` | DONE (`text/copyright.txt`; client may change) |
| Review notes completed (3 accounts, contact person) | OWNER-TODO (`text/review_notes.txt`) |
| Screenshots 1320x2868, 10 frames, no alpha | DONE (local demo data) |
| Screenshots re-captured on production data | OWNER-TODO |
| Banners and logos | DONE |
| Photo credits | DONE (`assets/CREDITS.md`) |

## Gate before you press Submit

1. `scripts/release/preflight.sh`: every row PASS except Android rows (ignore) and the Screenshots WARN.
2. `publish/char-limits-check.sh --strict` passes (no `TODO(owner)` left in `text/`).
3. TestFlight build tested on a phone against production (`07`).
