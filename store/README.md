# store/: everything uploaded to App Store Connect and Play Console

Source of truth for the words is `../STORE_LISTING.md`; these files are derived from it and must not diverge (`scripts/release/validate-metadata.sh` checks limits). The walkthrough is `../PUBLISHING.md`; the guided script is `scripts/release/publish-wizard.sh`.

| Folder | Contents | How it is made |
|---|---|---|
| `metadata/ios/en-US/` | name, subtitle, promotional_text, description, keywords, release_notes, support/marketing/privacy URLs, review_notes, copyright | Copied from STORE_LISTING.md sections 1, 2, 5. `review_notes.txt` and `copyright.txt` hold `TODO(owner)` placeholders (reviewer accounts, legal entity). Never put the local demo password there. |
| `metadata/android/en-US/` | title, short_description, full_description, whatsnew | STORE_LISTING.md section 3 |
| `assets/` | `play-icon-512.png` (512, 32-bit PNG), `feature-graphic-1024x500.png`, `ios-icon-1024.png` (no alpha) | `node scripts/brand/generate-store-assets.js` (needs `npm i --no-save sharp opentype.js`) |
| `screenshots/ios/` | 10 frames, 1320x2868 (iPhone 6.9"), in STORE_LISTING.md section 4 order, file names carry the captions; `captions.txt` | `scripts/release/capture-screenshots.sh` |
| `screenshots/android-phone/` | the same 10 frames scaled into 1080x2160 (Play's 2:1 maximum), padded with the page colour | same script |
| `web/` | association files, delete-account page draft, Terms/Privacy additions | see `web/README.md` |

## Read this before uploading screenshots

- **They show LOCAL demo data**: the seeded names (for example "Farhana Rahman", "Tariq Biswas", "Priya Biswas"), seeded photos, example.com addresses and phone numbers (screens 8 and 9 show a guest's contact details). Re-capture against clean production data (owner-created demo guest and host) before submitting: `DAYFUNA_DEMO_PASSWORD=... scripts/release/capture-screenshots.sh` runs against the backend on localhost:8000; to use production data you must build a Release app against production and capture by hand (the driver works only in Debug builds).
- **The Android set is the iPhone frames resized.** They show the iOS status bar and are acceptable only as placeholders. Re-capture on an Android emulator (Android has never been run here).
- **Missing sets**: iPad 13" (2064x2752) and Android 7"/10" tablet screenshots could not be produced: only the one iPhone simulator exists and installing iPad runtimes was off limits. The app declares iPad support (`TARGETED_DEVICE_FAMILY = 1,2`), so App Store Connect will require iPad screenshots. See PUBLISHING.md "Decision: iPad".
- Captions are not burned into the images (real screens only); paste them from `captions.txt` if you add overlays later.

## Regenerate

```bash
npm i --no-save sharp opentype.js potrace     # never added to package.json
node scripts/brand/trace-mark.js              # only if the logo art changes (-> assets/brand/df-mark.svg)
node scripts/brand/generate-assets.js         # app icons (iOS, Android)
node scripts/brand/generate-store-assets.js   # store/assets
```

The "df" mark is traced to a vector from the 329 px source, so every size is crisp, but only as a **flat silhouette**. The original two-tone teal/green/blue ribbon shading cannot be recovered from 329 px, so icons and the feature graphic use the white silhouette. Ask the designer for the original vector (SVG/AI) if you want the shaded mark in store art.
