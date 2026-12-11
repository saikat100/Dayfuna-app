# Dayfuna — store submission pack (App Store + Google Play)

Paste-ready copy and answers for App Store Connect and Play Console, plus the release checklist and an honest risk list. Publishing kit: see `PUBLISHING.md` and `store/`. Written against the app as built on 2026-12-05 (see `MOBILE.md` build log). Every `TODO(owner)` is something only the business owner can supply; nothing in this file invents contact details, ratings, awards, user counts or reviews.

Voice: stays and travel in Bangladesh, prices in BDT (`৳`). No GlobeAdmit / study-abroad wording anywhere in store copy.

Contents: 1 Identity · 2 App Store copy · 3 Google Play copy · 4 Screenshots · 5 Apple review notes · 6 Privacy answers · 7 Ratings and declarations · 8 Account deletion · 9 Release checklist · 10 Gaps and review risks

---

## 1. Identity

| Field | Value |
|---|---|
| App name (both stores) | `Dayfuna` (6 chars; store limit 30) |
| iOS subtitle (<=30) | `Stays and trips in Bangladesh` (29) |
| iOS bundle id | `com.dayfuna.app` (Xcode `PRODUCT_BUNDLE_IDENTIFIER`) |
| Android applicationId / namespace | `com.dayfuna.app` (`android/app/build.gradle`) |
| Primary category | iOS: **Travel**. Play: **Travel & Local** |
| Secondary category (iOS, optional) | Lifestyle |
| Version / build, first release | `1.0.0` / iOS build `1` / Android `versionCode 1` |
| Minimum OS | iOS 15.1 (`IPHONEOS_DEPLOYMENT_TARGET`), Android minSdk 24 (7.0) |
| Devices | iPhone + iPad (`TARGETED_DEVICE_FAMILY 1,2`), Android phones + tablets. iPhone is portrait only; iPad rotates. |
| Marketing URL | `https://dayfuna.com` |
| Support URL | `https://dayfuna.com/contact` (page exists; it lists the support email) |
| Support email | `support@dayfuna.com` is what the web Contact page and `src/config/env.ts` (`SUPPORT_EMAIL`) already publish. TODO(owner): confirm this mailbox is monitored before submitting; Play requires a working contact email. |
| Privacy policy URL | `https://dayfuna.com/privacy` |
| Terms URL | `https://dayfuna.com/terms` (Apple: add as a link in the description or in the EULA field; Play: not a field) |
| Account deletion URL (Play) | TODO(owner): see section 8, a public page does not exist yet |
| Copyright (iOS) | TODO(owner): `© 2026 <legal entity name>`; do not guess the entity |
| Developer name shown on stores | TODO(owner): Apple/Google account legal name (individual or organisation) |
| Developer phone / address (Play, Apple org) | TODO(owner) |
| Price | Free, no in-app purchases, no subscriptions |
| Availability | TODO(owner): choose countries; copy and BDT pricing are written for Bangladesh |
| Languages | English only (the app has no localisation; Settings says so) |

### Version and build rules

| What | Rule | Where to change |
|---|---|---|
| User-facing version (`1.0.0`) | Same on both platforms; raise for every public release | iOS `MARKETING_VERSION` (Xcode target > General > Version, both Debug and Release), Android `versionName` in `android/app/build.gradle`, `APP_VERSION` in `src/config/env.ts`, `version` in `package.json` |
| iOS build number | Must be unique and increasing per uploaded build for a given version | Xcode `CURRENT_PROJECT_VERSION`; mirror in `APP_BUILD` in `src/config/env.ts` |
| Android `versionCode` | Integer, must increase on every Play upload (even internal testing) | `android/app/build.gradle` `versionCode`; mirror in `APP_BUILD` |

Note: `package.json` currently says `0.0.1` while native and `env.ts` say `1.0.0`/`1`. Align it to `1.0.0` before tagging the release (cosmetic, but keep the four places in step).

---

## 2. App Store Connect copy

### Promotional text (<=170; editable without a new build)

```
Find apartments, houses, hotels and travel packages across Bangladesh. See prices in taka, check dates, request a stay and message your host.
```

### Description (<=4000)

```
Dayfuna is a marketplace for stays and travel in Bangladesh. Browse apartments, houses, hotels and travel packages from hosts and agencies, see the price in taka, and request your dates in a few steps.

FOR TRAVELLERS
- Browse without an account: featured stays, popular destinations, photos, amenities, house rules and reviews.
- Search and filter by category, type of place, city and area, dates, number of guests, bedrooms, price range and amenities.
- Check the availability calendar for a listing before you ask. Nights that are already taken are shown clearly.
- See the full price before you send a request: nights, cleaning fee and total, shown in Bangladeshi taka (৳).
- Request to book. A host or agency reviews each request and confirms or declines it; the status of every booking is shown in words on your Trips tab.
- Message your host from the booking, and attach documents the host asks for (PDF, Word, PNG or JPEG, up to 10 MB each).
- Read reviews written by guests who booked, and review your own stay afterwards.
- Save favourite places on your device.
- Read travel stories and read about each host or agency.

FOR HOSTS AND AGENCIES
Create a host account to switch the app into hosting mode:
- A Today view with requests to answer, arrivals, departures, this month's bookings and occupancy.
- Your listings: view, edit and create stays and travel packages.
- Booking requests: confirm or decline, mark guests as checked in, and mark stays complete.
- Block dates on the availability calendar.
- Read guest reviews and reply to them.
- Message your guests.

GOOD TO KNOW
- Dayfuna does not take payment inside the app. Payment for a stay or trip is arranged with the host or agency; a booking page records the payment method and status when one has been recorded.
- Cancellation terms are set by each host or agency. Check them on the listing before you book.
- Works in light and dark mode and respects your text-size setting.
- You can delete your account from Account > Delete account, inside the app.

Terms: https://dayfuna.com/terms
Privacy: https://dayfuna.com/privacy
Support: https://dayfuna.com/contact
```

### Keywords (<=100, comma-separated, no spaces after commas)

```
stay,apartment,house,hotel,travel,package,Bangladesh,Dhaka,booking,rental,trip,host,holiday,tour
```

Do not repeat the app name or category words Apple already indexes. Do not add competitor names.

### What's New, 1.0.0 (<=4000)

```
First release of Dayfuna for iPhone and iPad. Browse stays and travel packages across Bangladesh, request your dates, message hosts and manage your trips. Hosts can manage listings and booking requests in the same app.
```

---

## 3. Google Play copy

### Short description (<=80)

```
Book apartments, houses, hotels and trips across Bangladesh, priced in taka.
```
(76 chars)

### Full description (<=4000)

Use the App Store description from section 2 unchanged (2134 chars, well under the limit); it mentions no Apple-only features. Play has no keyword field, so the words in the description are what is indexed: keep "Bangladesh", "apartment", "house", "hotel", "travel package", "stay".

### What's new (<=500)

```
First release of Dayfuna. Browse stays and travel packages across Bangladesh, request your dates, message hosts and manage your trips. Hosts can manage listings and booking requests in the same app.
```

### Other Play listing fields

| Field | Value |
|---|---|
| App or game | App |
| Free or paid | Free |
| Contact email | `support@dayfuna.com` (TODO(owner): confirm) |
| Website | `https://dayfuna.com` |
| Phone | optional, TODO(owner) if you want it shown |
| App icon | `store/assets/play-icon-512.png` (512x512 32-bit PNG, `scripts/brand/generate-store-assets.js`) |
| Feature graphic | `store/assets/feature-graphic-1024x500.png` (generated; see section 4) |
| Tags (Play picks from a list) | Travel; Hotels and accommodation if offered |

---

## 4. Screenshot plan

### Required sizes

| Store | Slot | Pixel size (portrait) | Required? |
|---|---|---|---|
| App Store | iPhone 6.9" (iPhone 16/17 Pro Max) | 1320x2868 (also accepts 1290x2796) | Yes (2 to 10). Apple scales it down for smaller iPhones. |
| App Store | iPhone 6.5" (iPhone 11 Pro Max / XS Max) | 1284x2778 or 1242x2688 | Only if you do not provide 6.9" (6.9" alone is enough on current rules); provide if the console asks |
| App Store | iPad 13" (iPad Pro M4/M5) | 2064x2752 | Yes, the app supports iPad |
| App Store | iPad 12.9" (iPad Pro 2nd gen) | 2048x2732 | Only if the console asks; 13" covers it |
| Play | Phone | min 320px, max 3840px, 16:9 to 9:16; use 1080x1920 or 1080x2400, 2 to 8 | Yes (min 2) |
| Play | 7" tablet | 1200x1920 portrait (or 1920x1200) | Recommended; required for tablet-optimised ranking |
| Play | 10" tablet | 1600x2560 portrait (or 2560x1600) | Recommended |
| Play | Feature graphic | 1024x500 PNG/JPEG, no alpha | Yes |
| Play | App icon | 512x512 | Yes (`assets/store/play-icon-512.png`) |
| App Store | App icon | 1024x1024, no alpha (`assets/store/ios-icon-1024.png`) | Yes (already in the asset catalog) |

Always re-check the sizes in the live consoles on the day; Apple and Google change them.

### Screens to capture (same set on every device size, in this order)

Use only real screens. Light mode for the main set; optionally one dark-mode shot as the last slot.

| # | Screen (route) | Signed in as | Caption (<=40 chars, overlay or none) |
|---|---|---|---|
| 1 | Home (`Home`): hero, search plate, category tiles, featured rail | none | Stays and trips across Bangladesh |
| 2 | Search results (`Search`) with a city filter applied | none | Search by city, dates and price |
| 3 | Filters (`Filters`) showing dates, guests, price, amenities | none | Filter to what you need |
| 4 | Listing detail (`ServiceDetail`): photos, facts, price bar | none | See the price before you ask |
| 5 | Availability or date picker (`DateGuests`) with price breakdown | guest | Pick dates, see the total in ৳ |
| 6 | Trips (`BookingDetail`: status timeline) | guest | Follow every request |
| 7 | Messages (`Thread`) | guest | Message your host |
| 8 | Host Today (`Dashboard`) | host | Run your listings from your phone |
| 9 | Host booking requests (`HostBookingDetail`) | host | Confirm or decline requests |
| 10 | Dark-mode Home or Detail (optional) | none | Light and dark |

Do not show: Design Gallery (dev only), Welcome/Login forms with typed passwords, real customer names, phone numbers or emails, empty states, error banners, placeholder or "Skeleton" frames. Do not add star ratings, "#1", awards, download counts or press quotes to any frame.

Tablet sets: capture 4, 2, 5, 6 and 8 at tablet size so the two-column layouts show. These were never inspected on a tablet (see section 10); look at every frame before uploading and drop any that look wrong.

### Demo data note

The screenshots come from the local seed (`DayfunaBackend/prisma/seed.demo.ts`, gitignored, local only: guest `tariq.biswas@example.com`, host `farhana.rahman@example.com`, shared demo password documented in that file). Production data differs. Prefer capturing against production with a clean owner-created demo guest and host, or, if you capture from the local seed, make sure no seeded person names or example.com addresses are visible on screen. Never publish the demo password in store text.

### Capturing from the iOS simulator

Automated: `scripts/release/capture-screenshots.sh` (outputs `store/screenshots/`, local demo data, see `store/README.md`). Manual steps:

```bash
# list and boot devices (pick the sizes you need)
xcrun simctl list devices available
xcrun simctl boot "iPhone 17 Pro Max"      # 6.9"
xcrun simctl boot "iPad Pro 13-inch (M5)"  # iPad 13" (use the exact name from the list)
open -a Simulator

# optional: clean status bar (9:41, full battery, full bars)
xcrun simctl status_bar booted override --time 9:41 --batteryState charged --batteryLevel 100 \
  --cellularMode active --cellularBars 4 --wifiBars 3

# run a Release-like build for final shots (no dev menu, no yellow boxes)
npm start -- --reset-cache   # separate terminal, then:
npx react-native run-ios --simulator "iPhone 17 Pro Max" --mode Release

# take a screenshot of the booted device
xcrun simctl io booted screenshot ~/Desktop/dayfuna-01-home.png
```

Check each PNG's size with `sips -g pixelWidth -g pixelHeight <file>`; the 17 Pro Max simulator outputs 1320x2868. A Release build pointing at `https://dayfuna.com/api/v1` shows production data; a Debug build points at the local backend.

### Capturing on Android

The Android app has never been built in this workspace (no SDK). When it is: Android Studio emulator (Pixel 8 Pro for phone, Pixel Tablet / 10.1" for tablet, a 7" AVD for 7"), `adb exec-out screencap -p > shot.png`, or the emulator camera button. Turn on demo mode for a clean status bar (`adb shell settings put global sysui_demo_allowed 1`). Resize to the Play sizes above if the emulator output differs.

### Feature graphic (1024x500)

Brand-only, no UI text smaller than 24px, no claims. Use the generator's art direction (deep teal background, marigold/magenta/parrot pennant strip, the "df" mark / Dayfuna wordmark) and one line such as "Stays and trips across Bangladesh". Source: `scripts/brand/generate-store-assets.js`. Done: `store/assets/feature-graphic-1024x500.png` is generated by `scripts/brand/generate-store-assets.js` (white "df" mark, wordmark, tagline "Stays and trips across Bangladesh", pennants). The mark is now a traced flat vector (`assets/brand/df-mark.svg`, from the 329px source), crisp at any size but without the original two-tone shading; TODO(owner/designer): supply the original vector if you want the shaded mark.

---

## 5. Apple review notes (App Review Information)

### Sign-in required?

Yes for booking, trips, messages, documents and host features. Browsing is public. Provide two accounts.

| Field | Value |
|---|---|
| Guest (USER) username | TODO(owner): create a real reviewer guest account in **production**, e.g. a dedicated mailbox you control |
| Guest password | TODO(owner) |
| Host (AGENCY) username | TODO(owner): create a real reviewer host account in **production**; add at least one active listing owned by it |
| Host password | TODO(owner) |

Do NOT use `Demo@12345` or any `@example.com` demo account as production credentials; the local seed does not exist on the production database. The reviewer must also be able to complete a booking request and delete an account, so create a **third, disposable guest** account (or tell the reviewer to register one) for the deletion test, since deleting destroys the sign-in.

Before submitting, sign in to production with each reviewer account on a real device and walk the paths below.

### Paste into "Notes"

```
Dayfuna is a marketplace for stays and travel in Bangladesh. Guests request to book apartments, houses, hotels and travel packages from hosts and agencies. Payment for stays is arranged with the host outside the app (real-world services), so there is no in-app purchase and no payment SDK. The app has no third-party login (email and password only), so Sign in with Apple does not apply.

Reviewer accounts (production):
Guest: <TODO email> / <TODO password>
Host:  <TODO email> / <TODO password>

How to reach each feature
- Browse and search: open the app, no sign-in needed. Home > search, or Explore categories. Tap a listing for photos, price, availability and reviews.
- Book a stay (guest): open a listing > "Check dates" > choose dates and guests > "Request to book". The request is created as Pending; the host confirms or declines it.
- Trips and booking status (guest): Trips tab > a booking.
- Documents (guest): Trips > a booking > Documents > add (Files, photo library or camera). Camera and photo access are requested only when you tap those options.
- Messages: Messages tab > a booking thread (a thread exists once a booking exists; open it from the booking detail).
- Review a stay: Trips > a completed booking > Write a review.
- Hosting (host account): Account tab > "Switch to hosting". Host tabs: Today, Listings, Bookings, Messages, Account. Confirm or decline a request in Bookings > a request.
- Account deletion: Account tab > Delete account (bottom of the screen) > enter password > confirm. This anonymises the account immediately. Deletion is refused while the account has active (pending, confirmed or in-progress) bookings; the screen explains this.
- Privacy policy and Terms: Account > Settings > legal links, and on the Register screen.
- Help and support: Account > Help and support.

An ADMIN role exists but is web-only; an admin who signs in on mobile sees a notice to use the website.
No ads, no tracking, no analytics SDKs. Network traffic is HTTPS only. Contact for questions: <TODO(owner) name, phone, email>.
```

### Notes for yourself

- Apple needs a live production backend and working reviewer accounts at review time. If either is down, expect a 2.1 rejection.
- Because `DELETE /users/me` refuses accounts with active bookings, a reviewer testing deletion on the host or guest account with an open booking will see an error and could mistake it for a bug. Make sure the deletion-test account has no active bookings, and the review note says so (done above).
- Guideline 3.1.1 (payments): stays are physical-world services consumed outside the app, so IAP is not required. The app must not present itself as taking in-app payments; the booking screens say "Dayfuna does not take online payments yet" when no payment is recorded. Keep it that way.
- Guideline 4.8 (login services): only email and password; no Google/Facebook/Apple login, so Sign in with Apple is not needed. If a social login is ever added, Sign in with Apple (or an equivalent) becomes mandatory.

---

## 6. Privacy answers

### What the app collects (from `src/api/*` and the screens)

| Data | Where it comes from | Sent to |
|---|---|---|
| Name, email, password | Register / Login / Edit profile | Dayfuna API (`/auth`, `/users`); password stored hashed on the server |
| Phone (optional) | Register / Edit profile | Dayfuna API |
| Role (guest or host) and, for hosts, business name | Register | Dayfuna API (stored as the agency name) |
| Booking details: listing, dates, guests, host note, status, payment method and status records | Booking flow | Dayfuna API; visible to the host or agency |
| Messages between guest and host | Thread | Dayfuna API; visible to both parties |
| Documents a guest uploads for a booking (PDF/DOC/DOCX/PNG/JPEG, 10 MB) | Documents screen (Files, photo library, camera) | Dayfuna API `/documents`; visible to the host of that booking |
| Listing photos and details a host uploads | ListingEditor | Dayfuna API `/uploads`, hosted by ImgBB; public on listings |
| Reviews and host replies | Review, Reviews | Dayfuna API; public |
| Session tokens | Login | Stored in iOS Keychain / Android Keystore-backed storage on the device |
| Favourites, appearance choice | On device only (AsyncStorage) | Not sent anywhere |
| Device push token | Not collected: no push library is installed and nothing calls `registerDevice` | n/a today (update both forms the day push ships) |
| Precise or coarse location | Not collected (no location permission; "Open in Maps" hands the address to the Maps app) | n/a |
| Analytics, crash reporting, advertising IDs | None. No analytics, ads or attribution SDKs are in `package.json` | n/a |
| IP address | Seen by the server like any HTTPS request, and used for rate limiting | TODO(owner): confirm what the production server and reverse proxy log and for how long, and reflect it in the privacy policy |

Third parties that process data on Dayfuna's behalf: ImgBB (hosting of uploaded listing images), and whichever email provider the backend uses for password-reset mail. TODO(owner): confirm the production list; the policy must name or describe them.

### Apple App Privacy ("nutrition label")

Tracking: **No** (`NSPrivacyTracking` is false, no tracking domains). Purpose for every item below: **App Functionality**. Linked to the user: **Yes** for all. Used for tracking: **No**.

| Apple data type | Collect? | Notes |
|---|---|---|
| Contact Info > Name | Yes | |
| Contact Info > Email Address | Yes | |
| Contact Info > Phone Number | Yes | Optional field |
| User Content > Photos or Videos | Yes | Host listing photos; guest document photos |
| User Content > Emails or Text Messages | Yes | In-app chat messages (Apple counts in-app messages here) |
| User Content > Other User Content | Yes | Documents, reviews, host notes and replies |
| Purchases > Purchase History | Yes (conservative) | Booking records. No card or bank details are collected by the app. |
| Identifiers > User ID | Yes | Account id used by the API |
| Identifiers > Device ID | No (today) | Becomes Yes if push tokens are registered |
| Usage Data, Diagnostics, Location, Health, Financial Info, Contacts, Browsing/Search History (sent to a server), Sensitive Info | No | Search text is sent to the API as a query to return results and is not kept as a profile; if you decide it counts, add Search History |

Note: `ios/Dayfuna/PrivacyInfo.xcprivacy` now declares Name, Email, Phone, Photos or Videos, Emails or Text Messages, Purchase History, User ID and Other User Content (all linked, App Functionality, no tracking), matching the label above. Keep them in step.

Required-reason API entries already declared in the manifest: FileTimestamp (C617.1, 3B52.1), SystemBootTime (35F9.1), UserDefaults (CA92.1). Re-run the archive and check Xcode's Privacy Report (`Product > Archive > Generate Privacy Report`) for third-party SDK manifests before submitting.

### Google Play Data safety

| Question | Answer |
|---|---|
| Does the app collect or share any user data? | Collects: Yes. Shares: No (data given to ImgBB and the email provider as processors on Dayfuna's behalf is "service provider" handling, not sharing, per Play's definition; confirm with your legal advisor) |
| Is all user data encrypted in transit? | Yes (HTTPS only in release; Android cleartext is off in release builds) |
| Do you provide a way for users to request deletion? | Yes, in app (Account > Delete account) and via URL (section 8) |
| Committed to the Play Families Policy? | No (not a children's app) |

Data types, all: collected, **not shared**, **required** (unless noted), purpose **App functionality** (and **Account management** where noted).

| Play category > type | Collected | Optional? | Purposes |
|---|---|---|---|
| Personal info > Name | Yes | Required | App functionality, Account management |
| Personal info > Email address | Yes | Required | App functionality, Account management |
| Personal info > Phone number | Yes | Optional | App functionality |
| Personal info > User IDs | Yes | Required | App functionality, Account management |
| Photos and videos > Photos | Yes | Optional | App functionality |
| Files and docs > Files and docs | Yes | Optional | App functionality |
| Messages > Other in-app messages | Yes | Optional | App functionality |
| App activity > Other user-generated content | Yes | Optional | App functionality (reviews, notes) |
| Financial info | No | | The app records the payment method/status text only; no card, bank or wallet numbers |
| Location, Health, Contacts, Calendar, Audio, Web browsing, App info and performance (crash logs, diagnostics), Device or other IDs | No | | Update "Device or other IDs" when push ships |

### What deletion removes and what is kept

Source: `../DayfunaBackend/CONTEXT.md` "Mobile app support" and `DeleteAccountScreen`.

| Removed or anonymised | Kept |
|---|---|
| Name becomes "Deleted user"; email replaced by a unique `deleted-<id>-<hex>@deleted.dayfuna.invalid`; password made unusable; phone, avatar and device tokens cleared; account deactivated, `deletedAt` set; all sessions end. Hosts: agency anonymised ("Deleted host"), contact and licence fields cleared, listings deactivated. | Bookings, payments, reviews and messages stay on record (without personal details on the account) for the other party and for accounting and legal records. Uploaded booking documents are not removed by the deletion endpoint as documented. |

TODO(owner/engineering): confirm with the backend whether booking documents (ID or passport scans a guest may have uploaded) are deleted or anonymised on account deletion. If they are retained, the privacy policy and the deletion page must say so and for how long; if not required, delete them. This is the most sensitive data the app collects.

### Permission purpose strings (iOS `Info.plist`) and Android permissions

| Key / permission | Text or use |
|---|---|
| `NSCameraUsageDescription` | "Dayfuna uses the camera so you can photograph a document for a booking or a photo for your listing." |
| `NSPhotoLibraryUsageDescription` | "Dayfuna accesses your photos so you can attach a document to a booking or add photos to your listing." |
| Location, microphone, contacts, tracking (`NSUserTrackingUsageDescription`) | Not declared; not used |
| Android `INTERNET` | API calls |
| Android `ACCESS_NETWORK_STATE` | Offline banner |
| Android camera / storage | No manifest permission: pickers use the system picker; camera use through the library requests runtime permission when needed. Verify on a device that no extra permission is merged into the final manifest (`aapt dump permissions` on the AAB/APK). |

---

## 7. Ratings, audience and declarations

### Age rating

Answers are the same intent on both stores. Content that is user-generated: reviews, host/guest chat, listing text and photos.

| Question (Apple's questionnaire / IARC for Play) | Answer |
|---|---|
| Cartoon or fantasy violence, realistic violence, sexual content or nudity, profanity or crude humour, horror, alcohol/tobacco/drug references, mature themes, simulated gambling, contests | None |
| Medical or treatment information | None |
| Unrestricted web access | No (the in-app WebView only loads the Dayfuna legal pages; external links open in the system browser) |
| User-generated content / messaging between users | **Yes** (reviews, booking chat, listings). Answer honestly; this raises the rating floor on some systems |
| Gambling / loot boxes | No |
| Location sharing between users | No |
| In-app controls (parental controls, age assurance) | None |
| Expected result | Apple: 4+ or 9+/12+ depending on how the UGC answer maps; Play (IARC): Everyone to Teen. Accept the rating the questionnaire produces; do not edit it to be lower. |

Target audience (Play): **18 and over** is the safe choice because the app makes bookings with real-world providers and collects ID-type documents. Not designed for children; do not enrol in Families.

### Declarations

| Item | Answer |
|---|---|
| Ads | None. Play "Contains ads": **No** |
| In-app purchases | None |
| Government app (Play) | No |
| Financial features (Play) | No loans, banking, trading, crypto or payments in-app. Declare "My app doesn't provide any financial features". Bookings are requests; payment is outside the app |
| Health features (Play) | No |
| News app (Play) | No |
| COVID-19 / contact tracing | No |
| Photo and video permissions declaration (Play) | Not needed: system picker, no READ_MEDIA permissions |
| Advertising ID (Play) | App does not use it |
| Data collection by SDKs | None known; verify with `npm ls` and the final merged manifest |
| Export compliance (Apple) | `ITSAppUsesNonExemptEncryption = false` is set: only standard HTTPS/TLS from the OS is used, no proprietary or non-standard crypto. In App Store Connect answer "No" to proprietary/non-standard encryption; the exemption for standard encryption applies. (Some regions still ask for a self-classification; TODO(owner) if prompted.) |
| Sign in with Apple | Not required (no third-party login) |
| Content rights | You own or have licensed the brand, fonts (OFL), and icons. Listing photos belong to hosts; the Terms say hosts must be entitled to what they list. TODO(owner): confirm you hold the rights to the logo and any screenshot content |
| US tax / Google payments profile | TODO(owner): Apple "Free Apps" agreement; Play merchant account is not needed for a free app with no IAP |

---

## 8. Account deletion

### In app (satisfies Apple 5.1.1(v) and Play's in-app requirement)

Account tab > **Delete account** (also in Settings and About) > explains what is removed and kept > password > confirm "Delete my account" > signed out, back to Explore. Blocked with a clear message (409) while the user has pending, confirmed or in-progress bookings; hosts are also blocked by active bookings on their listings.

### Web URL (Google Play requires one)

Play's Data safety form asks for a URL where users can request deletion of their account and data without installing the app. **Today only the privacy page mentions deletion, by email** ("email support@dayfuna.com"), and its text does not mention the in-app option. A draft page is in `store/web/DeleteAccount.tsx.draft` (with Terms/Privacy additions in `store/web/legal-additions.md`). TODO(owner/web): publish it at `https://dayfuna.com/delete-account` and enter that URL in Play. Note: the backend CONTEXT says `booking_documents` rows are deleted on account deletion (files stay on the storage host); the text below says documents are retained. Confirm and align.

Minimal content for the page (it must name the app/developer "Dayfuna", be reachable without sign-in, and be specific):

1. Title "Delete your Dayfuna account" and the app name exactly as on the store.
2. Steps in the app: Account > Delete account > enter password > confirm.
3. Steps without the app: email `support@dayfuna.com` from the address on the account with the subject "Delete my account" (state what you verify and the expected time; TODO(owner): commit to a real timeframe).
4. What is deleted or anonymised (name, email, phone, photo, tokens, listings deactivated for hosts) and what is kept and why (bookings, payments, reviews, messages for the other party and records, per the table in section 6), plus retention periods. TODO(owner): supply the periods.
5. Note that accounts with active bookings must wait until those finish or be cancelled.
6. Also update `/privacy` to mention in-app deletion and the retention described above, and add the iOS/Android mobile data practices (mobile tokens in Keychain/Keystore, device push token once implemented).

Apple does not require a web page, only the in-app flow; it is fine to add the same URL to the privacy policy.

---

## 9. Release checklist

### 9.0 Before either store

- [ ] `API_BASE_URL` for release is `https://dayfuna.com/api/v1` (`src/config/env.ts`, chosen by `__DEV__`). Open the Release build and confirm Home loads real production data.
- [ ] Production API reachable over HTTPS with a valid certificate; CORS is irrelevant to native clients. Confirm `DELETE /users/me`, `/documents`, `/chats` are deployed on production (they were added for the mobile app) and that the production database is migrated.
- [ ] Production rate limits (100 requests / 15 min per IP, 10 / 15 min on auth) are tight for carrier-NAT mobile users; consider raising before launch.
- [ ] Design Gallery is hidden in release (`__DEV__` guard in `AccountScreen`); verify it is absent in the Release build.
- [ ] Versions aligned in four places (section 1).
- [ ] `npx tsc --noEmit`, `npm run lint`, `npm test` clean; `npx react-native bundle` succeeds for both platforms.
- [ ] Reviewer accounts and a live listing exist in production (section 5).
- [ ] `/privacy`, `/terms`, `/contact` load in the in-app WebView and in a browser; privacy page updated (section 8).
- [ ] Final QA gates in 9.3 passed on real devices.

### 9.1 Apple

1. Apple Developer Program membership (individual or organisation; organisation needs a D-U-N-S number and can take days). TODO(owner).
2. Certificates, Identifiers and Profiles: register App ID `com.dayfuna.app`. For universal links enable **Associated Domains** on the App ID. Push is not implemented, so do not enable Push Notifications yet.
3. App Store Connect > My Apps > New App: name Dayfuna, primary language English, bundle id `com.dayfuna.app`, SKU e.g. `dayfuna-ios` (TODO(owner): choose).
4. Xcode: open `ios/Dayfuna.xcworkspace` (not the `.xcodeproj`), target `Dayfuna` > Signing & Capabilities > Team = your team, "Automatically manage signing", add the **Associated Domains** capability with `applinks:dayfuna.com` (and `applinks:www.dayfuna.com`) once the file below is published. Currently no `.entitlements` file exists.
5. Set the scheme to Release, destination "Any iOS Device (arm64)", bump build, `Product > Archive`.
6. Organizer > Distribute App > App Store Connect > Upload. Fix any "Missing compliance" or privacy-manifest warnings.
7. TestFlight: wait for processing, add internal testers, install on at least one iPhone and one iPad; run the QA gates; optional external beta needs a short Beta App Review.
8. Fill the App Store Connect version page with section 2 copy, screenshots (section 4), App Privacy (section 6), age rating (section 7), review notes + reviewer accounts (section 5), privacy policy URL, support URL, copyright.
9. Select the build, **Submit for Review**. Choose manual or automatic release.

Draft files are ready in `store/web/` (see its README). Universal links (iOS): publish `https://dayfuna.com/.well-known/apple-app-site-association` (no extension, `Content-Type: application/json`, served over HTTPS without redirects) with appID `<TEAMID>.com.dayfuna.app` and paths for `/services/*`, `/agencies/*`, `/blog/*`, `/dashboard/bookings/*`, `/reset-password*`, mirroring the paths in `src/navigation/linking.ts`. Do this on the web repo/server, not here. Test with a real device: `xcrun simctl openurl booted https://dayfuna.com/services/<slug>`.

### 9.2 Google Play

1. Google Play Console developer account (one-time fee; identity verification; new personal accounts must run a closed test with the required number of testers for the required days before production access, check the current rule). TODO(owner).
2. Create app: name Dayfuna, default language English, App, Free; accept declarations.
3. **Upload keystore** (keep it and the passwords in a password manager; losing it forces a key-reset request):
   ```bash
   keytool -genkeypair -v -storetype PKCS12 \
     -keystore ~/dayfuna-upload.keystore -alias dayfuna-upload \
     -keyalg RSA -keysize 2048 -validity 10000
   ```
4. Put these exact names in `~/.gradle/gradle.properties` (never in the repo) or as environment variables (read by `android/app/build.gradle`):
   ```
   DAYFUNA_UPLOAD_STORE_FILE=/Users/<you>/dayfuna-upload.keystore
   DAYFUNA_UPLOAD_STORE_PASSWORD=...
   DAYFUNA_UPLOAD_KEY_ALIAS=dayfuna-upload
   DAYFUNA_UPLOAD_KEY_PASSWORD=...
   ```
   If `DAYFUNA_UPLOAD_STORE_FILE` is missing the release build is deliberately **unsigned** (it never falls back to the debug key), so Play will reject the artifact.
5. Enrol in **Play App Signing** (default for new apps): Google holds the app signing key; you sign uploads with the upload key above.
6. Bump `versionCode` (and `versionName` for a new public version) in `android/app/build.gradle`.
7. Build the bundle (needs JDK 17+ and the Android SDK, neither installed on the Mac used so far):
   ```bash
   cd android && ./gradlew clean bundleRelease
   # output: android/app/build/outputs/bundle/release/app-release.aab
   ```
   Smoke-test a release APK on a device first: `./gradlew assembleRelease` then `adb install app/build/outputs/apk/release/app-release.apk`.
8. Play Console > Testing > **Internal testing** > create release > upload the `.aab` > add testers > roll out. Install from the opt-in link on at least one phone and one tablet.
9. Complete the App content section: privacy policy URL, Data safety (section 6), ads, content rating, target audience, government/financial/health declarations (section 7), account deletion URL (section 8), app access (give the reviewer credentials from section 5: "All or some functionality is restricted" > add login instructions).
10. Review the **Pre-launch report** (runs automatically on internal/closed testing builds on real devices): fix crashes, accessibility and permission findings.
11. Production: create release, choose countries, add the listing assets (section 4), submit for review.

Platform rules to meet:

| Rule | Status |
|---|---|
| Target API level: Play requires new apps and updates to target a recent API level (about one year behind the newest). Currently `targetSdkVersion = 36` in `android/build.gradle`; compile 37, minSdk 24. | Re-check the deadline when you submit; raise `targetSdkVersion` if required |
| 64-bit | Required; RN 0.87 ships arm64-v8a and x86_64; confirm the AAB contains 64-bit libs |
| AAB (not APK) | Required for new apps: use `bundleRelease` |
| Release cleartext | `usesCleartextTraffic` is a manifest placeholder set by the React Native Gradle plugin (true for debug, false for release). Verify in the merged release manifest: `android/app/build/intermediates/merged_manifests/release/.../AndroidManifest.xml` should show `usesCleartextTraffic="false"` |
| Backup | `allowBackup=false` plus data extraction rules exclude everything (session tokens must not leave the device) |
| R8 / shrink | Enabled for release; R8 keep rules were not exercised. Run the release build through the whole flow |
| Edge-to-edge | Android 15+ enforces it; verify keyboard, status bar and gesture nav on a device |

Android App Links: publish `https://dayfuna.com/.well-known/assetlinks.json` with `package_name com.dayfuna.app` and the **Play App Signing SHA-256** (Play Console > Test and release > App integrity), plus the upload key if you sideload-test. Manifest already has `autoVerify` for `dayfuna.com` and `www.dayfuna.com`. Verify: `adb shell pm get-app-links com.dayfuna.app`.

### 9.3 Final QA gates (both platforms, Release build against production)

- [ ] Cold start on a fresh install, offline start, airplane-mode banner, recover when back online.
- [ ] Register guest > sign out > sign in > forgot password email > reset (`dayfuna://reset-password?token=...`).
- [ ] Search and filters, listing detail, gallery pinch/zoom, availability, booking request end to end, 409 (dates taken) path.
- [ ] Trips: status, cancel as allowed, documents upload from Files, photo library and camera, permission denied then Settings.
- [ ] Messages: send, retry on failure, read marker, unread badge.
- [ ] Host: switch mode, confirm and decline, complete, block dates, reply to a review, create and edit a listing.
- [ ] Delete account on a disposable guest and a disposable host; confirm they cannot sign in and the email can register again.
- [ ] Light and dark; largest Dynamic Type / font scale; iPhone SE-size and small Android; iPad portrait and landscape; Android tablet.
- [ ] Legal links open (WebView) and external links open in the browser.
- [ ] No Design Gallery, no `localhost` or `10.0.2.2` calls (check with a proxy or logs), no yellow/red boxes.
- [ ] Screen reader pass (VoiceOver, TalkBack) on booking flow and Trips.

---

## 10. Known gaps and review risks

### Not verified (from `MOBILE.md`)

| Gap | Impact |
|---|---|
| Android has never been built or run here (no SDK/JDK); manifest and gradle only reviewed by reading. Keyboard avoidance on edge-to-edge, ripple, adaptive/monochrome icon, R8 keep rules untested | Treat the first Android build as unverified; do not promise an Android date until an internal-track build passes QA |
| Tablet (iPad, Android) and small-phone (iPhone SE, 320dp) layouts reasoned about, not inspected | Tablet screenshots and "iPad supported" claims depend on a manual pass; Apple reviews on iPad |
| Most tap interactions never exercised in a simulator (forms, dialogs, optimistic send, photo picking, camera, delete flow, saving a listing, replying to reviews, WebView legal pages, gallery pinch) | Run the QA gates on devices before submit |
| Dark mode and large text only spot-checked | Fix before capturing the dark screenshot |
| Push notifications not implemented (no library; nothing registers a device token). Notifications are in-app only | Do not mention push in any store text (copy above does not); no Push entitlement needed |
| NativeWind semantic class dark switching not eyeballed | Low risk, the kit uses typed theme |
| Universal and App Links inactive until the association files are published and the Associated Domains entitlement is added | Links open the website instead of the app; custom scheme `dayfuna://` works |

### Backend or product gaps that can show up in review

Fixed in the app (mobile 1.0.0 work, 2026-12-05): listing photos are sent and stored (`thumbnail`, up to 30 `gallery`); hosts can pause and resume (`PATCH /services/:id/active`, with "Paused by Dayfuna" when an admin paused it); `agencyName` is saved at registration; guests cancel only PENDING bookings (CONFIRMED shows "contact the host"); host inbox shows guest names and unread counts; profile photo upload works; privacy manifest matches the label; version is 1.0.0; in-app Report and Block exist (see 1.2 below).

| Gap still open | Risk |
|---|---|
| Web Terms page lacks UGC wording (no objectionable content, report/block, removal and suspension rights, report contact). Wording is listed in `MOBILE.md` | 1.2: the Terms must state it before submission |
| Web pages still show a "Draft: pending legal review" notice (the app hides it) | Remove on the web before submission |
| Web account-deletion page (Play requires a URL) and privacy-policy text updates (section 8) | 5.1.1 and Play |
| Booking documents retained after account deletion per current docs | Privacy exposure; see section 6 |
| Review lists do not hide a blocked user's reviews (backend does not filter) | Minor; chat and messaging are blocked |
| Moderation process: the 24h response target is only a backend suggestion; someone must own the queue | 1.2 expects timely action |
| Payments: the app only displays recorded payment info; stays are paid outside the app | Keep copy honest; fine for 3.1.1 |

### Likely rejection triggers, by guideline

| Guideline | Risk | What to do |
|---|---|---|
| **5.1.1(v)** Account deletion | Present in app and reachable (Account > Delete account). Risk: the 409 block while bookings are active can read as "you cannot delete". Apple allows reasonable conditions if clearly explained | Keep the explanation text; mention it in review notes (done) |
| **2.1** App completeness / demo account | Production reviewer accounts and a live listing are mandatory; broken or missing backend, empty production catalogue, or the gaps above cause rejection | Create accounts, seed at least one real listing, test every path in 5 |
| **5.1.1** Privacy policy link | URL present and in app; the policy text is thin: it does not mention mobile storage, in-app deletion, retention periods, or processors (ImgBB, email provider) | Update `/privacy` before submission (section 8) |
| **5.1.2 / label mismatch** | Manifest and label now agree (8 types, no tracking) | Re-check if data collection changes |
| **1.2** User-generated content | In-app Report (message, user, review, listing) and Block exist, with a Blocked users screen and consent copy at registration. Still needed: UGC wording on the web Terms and a staffed moderation process | Publish the Terms wording; confirm someone handles reports |
| **4.0 / 4.2** Design, minimum functionality | UI kit is bespoke and consistent; app is clearly more than a website wrapper (native booking, host mode) | Fine; the in-app WebView is used only for legal pages |
| **4.8** Login services | N/A: email and password only | Re-evaluate if social login is added |
| **3.1.1** Payments | N/A: physical-world stays paid outside the app; no digital goods | Do not add copy implying paid digital features |
| **5.1.1(i) / permissions** | Camera and photo strings are present and specific; used only when the user picks those options | Keep strings in step with real use; remove camera/photo only if both document and listing photos are dropped |
| **2.3** Accurate metadata | Screenshots and copy must show the real app; no invented claims | Use section 4 rules |
| **4.3 Spam / design copies** | Another business (GlobeAdmit) exists but has different branding and category | Keep GlobeAdmit text out of every listing field |
| ATS | `NSAllowsLocalNetworking = true` stays in all builds (dev localhost); it does not permit public HTTP | Acceptable; no arbitrary loads |
| Android: Play deceptive-behaviour / data safety mismatch | Data safety must match the app and the privacy policy | Re-answer if push, analytics or new SDKs are added |
| Android: target API / testing requirement | New personal developer accounts must run a closed test before production | Plan lead time |

### Other housekeeping

- Remove camera/photo purpose strings only if those features are dropped; leave `ITSAppUsesNonExemptEncryption=false`.
- `react-native-edge-to-edge` is still in `package.json`, native-only by earlier policy; confirm it is actually needed or remove it in a code task (not here).
- The icon was generated from a 329px source mark; replace with a hi-res/vector mark and re-run `scripts/brand/generate-assets.js` for a sharper 1024/512 icon.
- Keep this file current: re-answer sections 6 and 7 whenever data collection, SDKs, push, payments or login methods change.
