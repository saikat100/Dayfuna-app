# Dayfuna: publish to the Apple App Store (START HERE)

This folder is the complete iOS kit: every field, text file, image and guide you need in App Store Connect. It is the single source of truth for iOS; `../store/` keeps only the Android files and the website association files.

**App:** Dayfuna 1.0.0 (build 1), bundle id `com.dayfuna.app`, **iPhone only** (decision below), price Free.
**Developer account on this Mac:** the client's paid Individual account, Team ID `27B3RZQ3N3`. **Publisher name on the App Store: "Abu Nabi" (confirmed).** Xcode here is signed in with it, so signing and archiving work from this Mac. Working on a client's account: see `01`.

## The steps, in order

| Step | File | Who | Time |
|---|---|---|---|
| 1 | `01-apple-developer-account.md` | Client (Account Holder): agreements, developer access | 30 min |
| 2 | `02-create-app-record.md` | Owner | 10 min |
| 3 | `03-app-information-and-pricing.md` | Owner (paste from `text/`) | 15 min |
| 4 | `04-app-privacy.md` | Owner | 15 min |
| 5 | `05-version-page.md` | Owner: paste text, upload screenshots | 45 min |
| 6 | `06-build-and-upload.md` | Owner runs the script; TestFlight test | 1 to 2 hours |
| 7 | `07-submit-for-review.md` | Owner | 30 min |
| 8 | `08-if-rejected.md` | Only if Apple rejects | |

Other files: `CHECKLIST.md` (every item with a status), `PRODUCTION-BLOCKERS.md` (the live server problem), `WEB-CHANGES.md` (website pages Apple checks).

## What is in the folder

- `text/`: one `.txt` per console field, ready to paste. `./char-limits-check.sh` proves the limits (all text is inside them).
- `assets/app-icon-1024.png`: the App Store icon (1024x1024, RGB, no alpha, no rounded corners; already in the Xcode project).
- `assets/screenshots/iphone-6.9/`: 10 marketing screenshots, 1320x2868 PNG (each about 0.2 to 0.3 MB; Apple's limit per set is 10 images). `raw/` has the plain captures. Rebuild: `scripts/release/capture-screenshots.sh` then `node scripts/brand/generate-screenshots.js`.
- `assets/banner/`: 1024x500 feature banner, 1920x1080 hero, 1200x630 Open Graph image. App Store Connect has **no banner field**: use them for your website, social media and press.
- `assets/logo/`: mark and wordmark, white and teal, transparent PNG (512 and 1024) and SVG.
- `assets/CREDITS.md`: sources and licences of third-party photos in the screenshots.

## Decisions made

- **iPhone only for v1.** `TARGETED_DEVICE_FAMILY` was `1,2`, which would have forced iPad 13-inch screenshots and iPad review, and the iPad layouts were never tested on a real iPad. It is now `1`; iPad orientations were removed from `Info.plist`. The tablet-responsive layout code stays (Android tablets use it). Add iPad later in an update (needs 2064x2752 iPad screenshots).
- `NSAllowsLocalNetworking` stays in `Info.plist`: it only allows plain HTTP to local network hosts (the dev Metro and API on the simulator), it does not allow public HTTP, `NSAllowsArbitraryLoads` is `false`, and the Release app uses only `https://dayfuna.com`. It is the React Native default and does not trigger an App Store question.
- Publisher is the client's Individual account "Abu Nabi" (confirmed by the owner). It appears as the seller; an Individual account cannot show a company name.

## The 5 biggest blockers (read these)

1. **The live backend is broken.** `https://dayfuna.com/api/v1/services` returns HTTP 500 and the report route (`POST /reports`) is missing, because the last backend deploy did not finish (migrations not applied). Apple reviewers use production: this is a certain rejection. Fix steps: `PRODUCTION-BLOCKERS.md`.
2. **Reviewer accounts and real listings do not exist in production.** Create a guest, a host (with one active listing) and a disposable guest; put them into `text/review_notes.txt` and the console (`05`).
3. **The Terms and Privacy pages say "Draft: pending legal review".** The new web pages (`/delete-account`, user-content rules, retention) are written but not deployed (`WEB-CHANGES.md`). Apple expects a final privacy policy.
4. **Screenshots must be re-captured on production data** before submission. The current set uses local demo data with fictional "Demo Host 01" accounts and third-party CC0 photos; Apple may reject misleading screenshots (2.3).
5. **Client-supplied values:** copyright line, a reviewer contact person and phone, a support mailbox that is really monitored (`support@dayfuna.com`), countries, content-rights confirmation, final legal text.

## Done by Claude vs owner-only

Done: iPhone-only project, signing team set in the Xcode project, app review scan fixes, privacy manifest check, all text, screenshots, banners, logos, web pages (uncommitted), scripts, this guide.
Owner-only: everything in a console, accounts, signing in production, legal text, deploying the backend and website, TestFlight testing on a phone, pressing Submit.
