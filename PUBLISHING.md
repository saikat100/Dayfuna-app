# Publishing Dayfuna (App Store + Google Play)

**iOS: the canonical kit is `publish/` (start at `publish/README.md`)**: field-by-field guide, paste-ready text, screenshots, banners, logos, production blockers. This file is the short cross-platform path; Android copy and files live in `STORE_LISTING.md` and `store/` (see `store/README.md`). Guided version of everything below: `scripts/release/publish-wizard.sh`.

## Order of operations

1. **Owner accounts** (days to weeks): Apple Developer Program (individual or organisation; organisation needs a D-U-N-S number) and Google Play Console (a personal account created after 13 Nov 2023 must run a closed test with 12 testers for 14 continuous days before production; verified against Google's help page on 2026-12-12, re-check it).
2. **Website** (other repo): the Terms/Privacy text and `/delete-account` page are written as uncommitted changes in `../DayfunaFrontend` (`publish/WEB-CHANGES.md`); deploy them. Association files: `store/web/`. Privacy, Terms, Contact and the deletion URL must be live and truthful.
3. **Production data**: reviewer guest + host accounts, one live listing, disposable guest for the deletion test. Never use the local demo password or `@example.com` accounts.
4. **Re-capture screenshots** against clean production data (iOS: `publish/assets/screenshots`), plus real Android shots.
5. **Version**: `scripts/release/bump-version.sh 1.0.0 <build>` (build must exceed every earlier upload per platform).
6. **Gate**: `scripts/release/preflight.sh` must be all PASS.
7. **iOS**: `scripts/release/ios-archive.sh` (team `27B3RZQ3N3`, the client's Individual account; override with `DAYFUNA_IOS_TEAM_ID`), upload the `.ipa` with Transporter (or `DAYFUNA_IOS_UPLOAD=1`), TestFlight, submit.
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
| `node scripts/brand/generate-store-assets.js` | Play icon 512 and feature graphic (`store/assets`); iOS icon, banners, logos (`publish/assets`) (`npm i --no-save sharp opentype.js`) |
| `node scripts/brand/generate-screenshots.js` | App Store marketing screenshots from `publish/assets/screenshots/raw` |
| `scripts/release/publish-wizard.sh` | Interactive walk through both consoles |

## What the owner must supply

Apple agreements (Account Holder), SKU, countries; reviewer accounts and contact details; confirmed support mailbox; retention periods and the document-file deletion answer (Terms/Privacy/deletion page TODOs); Play App Signing SHA-256 for `assetlinks.json`; production-clean screenshots; real owner phone/address where a console asks.

## Decision: iPhone only (v1)

Decided: the iOS app is **iPhone-only** (`TARGETED_DEVICE_FAMILY = 1`, no iPad orientations in `Info.plist`). With iPad enabled App Store Connect would require iPad 13-inch screenshots (2064x2752) and Apple would review on iPad, and the tablet layouts were never inspected on a real iPad. The tablet-responsive layout code stays for Android tablets. To add iPad later: set the family back to `1,2`, restore the iPad orientations, capture iPad screenshots, test on a device.

## Not done or not verifiable here

- **Android has never been built or run** (no JDK/SDK): no `.aab`, no merged-manifest check, no R8 run, no keystore created by the script against a real `keytool` (tested with a stub). The JS bundle for Android builds.
- iOS signing: the team is set in the project; see the signing check in `MOBILE.md` Build log. No upload was made.
- Screenshots use local demo data; the Android set is resized iPhone frames; no tablet sets.
- Universal/App Links are inactive until the association files are served and (iOS) the Associated Domains entitlement is added (documented in `store/web/README.md`, not added: it needs a paid team).
- The "df" vector is a traced flat silhouette; the shaded two-tone original is not reproduced.
- The web drafts were not compiled in the web repo.
