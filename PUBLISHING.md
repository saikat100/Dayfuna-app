# Publishing Dayfuna (App Store + Google Play)

Short path. Copy, answers and risks live in `STORE_LISTING.md`; uploadable files in `store/` (see `store/README.md`). Guided version of everything below: `scripts/release/publish-wizard.sh`.

## Order of operations

1. **Owner accounts** (days to weeks): Apple Developer Program (individual or organisation; organisation needs a D-U-N-S number) and Google Play Console (a personal account created after 13 Nov 2023 must run a closed test with 12 testers for 14 continuous days before production; verified against Google's help page on 2026-12-12, re-check it).
2. **Website** (other repo): apply `store/web/` (Terms/Privacy text, `/delete-account` page, association files). Privacy, Terms, Contact and the deletion URL must be live and truthful.
3. **Production data**: reviewer guest + host accounts, one live listing, disposable guest for the deletion test. Never use the local demo password or `@example.com` accounts.
4. **Re-capture screenshots** against clean data, plus iPad and Android shots (see "Not done here").
5. **Version**: `scripts/release/bump-version.sh 1.0.0 <build>` (build must exceed every earlier upload per platform).
6. **Gate**: `scripts/release/preflight.sh` must be all PASS.
7. **iOS**: `DAYFUNA_IOS_TEAM_ID=XXXXXXXXXX scripts/release/ios-archive.sh`, upload the `.ipa` with Transporter (or `DAYFUNA_IOS_UPLOAD=1`), TestFlight, submit.
8. **Android**: `scripts/release/android-keystore.sh` once (back the key up), then `scripts/release/android-bundle.sh`, internal track, closed test, production.

## Commands

| Script | Purpose |
|---|---|
| `scripts/release/preflight.sh [--quick]` | PASS/FAIL table: versions, release URL, cleartext, debug leftovers, privacy manifest, permission strings, icon alpha, secrets, metadata limits, owner values, tsc/lint/jest, both release bundles |
| `scripts/release/bump-version.sh <semver> [build]` | package.json, lockfile, Xcode (both configs), build.gradle, `env.ts`; idempotent |
| `scripts/release/ios-archive.sh` | Release archive + App Store `.ipa` (`ios/ExportOptions.plist`, needs `DAYFUNA_IOS_TEAM_ID`) |
| `scripts/release/android-keystore.sh` | Upload keystore outside the repo, random passwords, SHA-256, gradle properties |
| `scripts/release/android-bundle.sh` | `./gradlew bundleRelease` with `DAYFUNA_UPLOAD_*` signing; stops if unsigned |
| `scripts/release/validate-metadata.sh [--strict]` | Store character limits; `--strict` also fails on `TODO(owner)` |
| `scripts/release/capture-screenshots.sh` | Simulator screenshots via a temporary driver (removed afterwards, grep-checked) |
| `node scripts/brand/generate-store-assets.js` | Play icon 512, feature graphic, iOS icon check (`npm i --no-save sharp opentype.js`) |
| `scripts/release/publish-wizard.sh` | Interactive walk through both consoles |

## What the owner must supply

Apple Team ID, legal/seller name and copyright line, SKU, countries; reviewer accounts and contact details; confirmed support mailbox; retention periods and the document-file deletion answer (Terms/Privacy/deletion page TODOs); Play App Signing SHA-256 for `assetlinks.json`; production-clean screenshots; real owner phone/address where a console asks.

## Decision: iPad

The Xcode project has `TARGETED_DEVICE_FAMILY = "1,2"` (iPhone + iPad), unchanged. Apple then requires iPad 13-inch screenshots (2064x2752), which could not be produced here (only one iPhone simulator may exist). Choose one:
- **Keep iPad** (current): capture 4 to 6 iPad frames (simulator or device), and test the two-column layouts, which were only emulated by forcing window width.
- **iPhone only**: Xcode target > General > Supported Destinations, remove iPad; ship faster, add iPad later. Not changed silently: it is the owner's call.

## Not done or not verifiable here

- **Android has never been built or run** (no JDK/SDK): no `.aab`, no merged-manifest check, no R8 run, no keystore created by the script against a real `keytool` (tested with a stub). The JS bundle for Android builds.
- No signing or upload for iOS (no Apple team): only an unsigned Release compile was proven.
- Screenshots use local demo data; the Android set is resized iPhone frames; no iPad or tablet sets.
- Universal/App Links are inactive until the association files are served and (iOS) the Associated Domains entitlement is added (documented in `store/web/README.md`, not added: it needs a paid team).
- The "df" vector is a traced flat silhouette; the shaded two-tone original is not reproduced.
- The web drafts were not compiled in the web repo.
