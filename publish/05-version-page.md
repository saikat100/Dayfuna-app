# Step 5: The version page, field by field

Where: App Store Connect > your app > left menu **iOS App** > **1.0 Prepare for Submission**. The fields are listed in the order the page shows them. Every value to paste is a file in `text/` (open it, select all, copy, paste). Limits are enforced by the console; `./char-limits-check.sh` proves the files are inside them.

| # | Field on the page | Limit | Paste or choose | Source file |
|---|---|---|---|---|
| 1 | **App Previews and Screenshots** > iPhone **6.9" Display** (the console may show it as "iPhone 6.9 inch") | 1 to 10 images | Drag the 10 PNG files of `assets/screenshots/iphone-6.9/` in the order of their file names (01 first). Size 1320x2868. See "Screenshots" below. | `assets/screenshots/iphone-6.9/` |
| 2 | **Promotional Text** | 170 (141 used) | Paste. Can be edited any time without a new build. | `text/promotional_text.txt` |
| 3 | **Description** | 4000 (2132 used) | Paste. It already ends with the Terms, Privacy and Support links. | `text/description.txt` |
| 4 | **Keywords** | 100 (96 used) | Paste. Comma separated, no spaces after commas. Do not repeat the app name. | `text/keywords.txt` |
| 5 | **Support URL** | | `https://dayfuna.com/contact` | `text/support_url.txt` |
| 6 | **Marketing URL** (optional) | | `https://dayfuna.com` | `text/marketing_url.txt` |
| 7 | **Version** | | `1.0` (the app's `1.0.0` is fine; keep both identical) | |
| 8 | **Copyright** | | `2026 Abu Nabi` (the seller name of the client's Individual account, confirmed). Change it only if the client wants a different legal owner named. | `text/copyright.txt` |
| 9 | **What's New in This Version** | 4000 (209 used) | Paste. | `text/release_notes.txt` |
| 10 | **Build** | | Choose after the upload from Step 6 has finished processing: the plus button > pick the build. | |
| 11 | **App Review Information** > **Sign-in required** | | Tick it. | |
| 12 | Sign-in **User name / Password** | | **OWNER-TODO.** One reviewer account for a guest (production). Put the host account and the third deletion-test account in the Notes box (below) because the console has room for only one pair. Never use the local demo password or any `@example.com` account. | |
| 13 | Contact **First name, Last name, Phone number, Email** | | **OWNER-TODO.** A real person who answers if Apple calls or writes. Phone in international format, e.g. `+880...`. | |
| 14 | **Notes** | 4000 | Paste `text/review_notes.txt` and replace every `TODO(owner)` with the real values. | `text/review_notes.txt` |
| 15 | Attachment (optional) | | Nothing needed. | |
| 16 | **Version Release** | | **Manually release this version** is safest for a first launch (you choose the day after approval). | |
| 17 | **Phased Release for Automatic Updates** | | Leave off. | |

Also on the same page (lower, wording varies): **Routing App Coverage File**: leave empty. **Game Center**: no.

## Screenshots

- Requirement (Apple, read 2026-12-31, https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/): 1 to 10 screenshots per device size; `.png`, `.jpg` or `.jpeg`; **no alpha or transparency**. iPhone sizes accepted include **1320x2868, 1290x2796, 1260x2736** (6.9-inch class), 1284x2778 and 1242x2688 (6.5-inch class), 1206x2622 and 1179x2556 (6.3/6.1-inch class). If your UI is the same on all sizes you only need the largest: App Store Connect scales them down.
- This kit provides the **6.9" set, 1320x2868** (`iphone-6.9/`). If the console still asks for another size, upload the same frames from `iphone-6.3/` (1206x2622). The two sets come from one script, so the content is identical.
- **iPad 13-inch screenshots are required** (the distributed build supports iPad). None are in this kit yet: capture them from an iPad simulator.
- The frames are marketing-style: brand background, a headline, and a real screen of the app inside a device-style frame. They contain no ratings, awards or user counts.
- **Before you submit, re-capture on production data** (checklist). The current frames use local demo data with clearly fictional accounts ("Demo Host 01") and third-party photos listed in `assets/CREDITS.md`.

Headlines in order: 1 Stays and trips across Bangladesh, 2 Search by city, dates and price, 3 Filter to what you need, 4 See the price before you ask, 5 Pick dates, see the total in taka, 6 Follow every request, 7 Message your host, 8 Run your listings from your phone, 9 Confirm or decline requests, 10 Light and dark.

## App Review notes: what the reviewer needs

- Two production accounts that work **now** (guest and host with at least one active listing) plus a third guest for the deletion test. Test each one on a real phone first.
- The production server must be up and return data (see `PRODUCTION-BLOCKERS.md`: at the time of writing it does not).
- The notes explain: no in-app payments (stays are paid outside the app, so no In-App Purchase is needed, Guideline 3.1.1), no third-party login (no Sign in with Apple needed, 4.8), where Delete account, Report/Block and Support are.

## Age rating (App Information > Age Rating > Edit)

Apple's questionnaire changes; the console wording wins. Dayfuna's honest answers:

| Topic | Answer |
|---|---|
| In-app controls: parental controls, age assurance | **None** |
| Capabilities: **User-Generated Content**, **Messaging and chat** | **Yes** (reviews, guest/host chat, listings and photos) |
| Capabilities: unrestricted web access | **No** (the in-app WebView only opens Dayfuna's legal pages; other links open the browser) |
| Capabilities: advertising | **No** |
| Violence (cartoon or realistic), horror or fear themes, sexual content or nudity, profanity or crude humour, alcohol, tobacco or drug references, mature or suggestive themes | **None** |
| Simulated gambling, real gambling, contests, loot boxes | **None / No** |
| Medical or wellness information | **None** |
| Made for Kids | **No** (do not tick) |

Accept the rating the form produces (it will be higher than 4+ because of user-generated content and chat). Do not override it lower. Apple's page says an Unrated app cannot be published and that a rating can only be raised by override: https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating/

## Content rights, export compliance, advertising identifier

| Question | Answer | Where |
|---|---|---|
| Does your app contain, show or access third-party content? | **Yes** (user-posted listings, photos, reviews). You confirm you have the rights you need: your Terms require hosts to be entitled to what they list. **OWNER-TODO: your confirmation.** | App Information > Content Rights |
| Export compliance: does your app use encryption? | The app sets `ITSAppUsesNonExemptEncryption = false` in `Info.plist` because it uses only the standard HTTPS/TLS built into iOS. The console then does not ask; if it does, answer: uses encryption **Yes** (standard HTTPS), proprietary or non-standard algorithms **No**, so it is exempt. France: some regions ask for a declaration of standard encryption; if asked, say it is exempt standard encryption. | Appears when you select the build |
| Does this app use the **Advertising Identifier (IDFA)**? | **No.** The app has no ads, no attribution SDK and never reads the advertising id. | Submission questions |
| Digital Services Act trader status | Only asked if you sell in the EU. If you list EU countries, Apple will ask you to declare whether you are a trader (a business) and to publish contact details. Bangladesh-only availability avoids this. | App Store Connect > **Business** |
| Does your app use third-party login? | No (email and password). | |

## Last look

1. Open the **App Store preview** in the page (if available) or check each field again for typos.
2. Every `TODO(owner)` must be gone. `./char-limits-check.sh --strict` fails while any remain.
3. Go to `06-build-and-upload.md`, then come back to field 10 (Build) and finish with `07-submit-for-review.md`.
