# store/: Android (Play Console) files and website association files

**iOS has moved: everything for the App Store (text, screenshots, icon, banners, logos, guides) is in `../publish/` (start at `../publish/README.md`).** Do not keep iOS copies here.

Source of truth for the words is `../STORE_LISTING.md`; these files are derived from it and must not diverge (`scripts/release/validate-metadata.sh` checks limits). The walkthrough is `../PUBLISHING.md`; the guided script is `scripts/release/publish-wizard.sh`.

| Folder | Contents | How it is made |
|---|---|---|
| `metadata/android/en-US/` | title, short_description, full_description, whatsnew | STORE_LISTING.md section 3 |
| `assets/` | `play-icon-512.png` (512, 32-bit PNG), `feature-graphic-1024x500.png` | `node scripts/brand/generate-store-assets.js` (needs `npm i --no-save sharp opentype.js`) |
| `screenshots/android-phone/` | the same 10 frames scaled into 1080x2160 (Play's 2:1 maximum), padded with the page colour | same script |
| `web/` | association files (`apple-app-site-association` already has team `27B3RZQ3N3`; `assetlinks.json` needs the Play SHA-256) | see `web/README.md` |

## Read this before uploading Android screenshots

- **The Android set is the iPhone frames resized** (plain captures, local demo data with fictional "Demo Host" accounts and third-party CC0 photos, see `../publish/assets/CREDITS.md`). They show the iOS status bar and are placeholders. Re-capture on an Android emulator (Android has never been run here) and on production data.
- Missing: Android 7"/10" tablet screenshots.
- iOS screenshots: `../publish/assets/screenshots/` (iPhone only, no iPad set needed).

## Regenerate

```bash
npm i --no-save sharp opentype.js potrace     # never added to package.json
node scripts/brand/trace-mark.js              # only if the logo art changes (-> assets/brand/df-mark.svg)
node scripts/brand/generate-assets.js         # app icons (iOS, Android)
node scripts/brand/generate-store-assets.js   # store/assets (Play) and publish/assets (iOS icon, banners, logos)
node scripts/brand/generate-screenshots.js    # publish/assets/screenshots/iphone-6.9
```

The "df" mark is traced to a vector from the 329 px source, so every size is crisp, but only as a **flat silhouette**. The original two-tone teal/green/blue ribbon shading cannot be recovered from 329 px, so icons and the feature graphic use the white silhouette. Ask the designer for the original vector (SVG/AI) if you want the shaded mark in store art.
