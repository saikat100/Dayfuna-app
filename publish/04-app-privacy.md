# Step 4: App Privacy ("nutrition label")

Where: App Store Connect > your app > left menu **App Privacy** > **Get Started** (or Edit). Time: 15 minutes.
Source of truth: the app's real behaviour (`src/api/*`), `ios/Dayfuna/PrivacyInfo.xcprivacy` (a Jest test keeps it in step) and the checks of `node_modules` native libraries on 2026-12-31 (image picker, async storage and React Native ship their own privacy manifests; none declares tracking; nothing in the app sends data to analytics, ads or attribution services).

Enter exactly these answers. If you add an SDK (analytics, push, crash reporting) later, redo this page and the manifest.

## 1. First screen

| Question | Answer |
|---|---|
| Privacy Policy URL | `https://dayfuna.com/privacy` |
| Do you or your third-party partners collect data from this app? | **Yes, we collect data from this app** |

## 2. Data types: tick these (and nothing else)

For **each** type below, the follow-up questions are the same (shown once in section 3).

| Category | Data type to tick | Why (what the app really sends) |
|---|---|---|
| Contact Info | **Name** | Register and Edit profile |
| Contact Info | **Email Address** | Register and sign in |
| Contact Info | **Phone Number** | Optional field on Register and Edit profile |
| User Content | **Photos or Videos** | Host listing photos; profile photo; guest document photos |
| User Content | **Emails or Text Messages** | In-app chat between guest and host (Apple counts in-app messages here) |
| User Content | **Other User Content** | Reviews, host replies, booking notes, uploaded documents, listing text |
| Purchases | **Purchase History** | Booking records (the app takes no card or bank details; this is the conservative choice) |
| Identifiers | **User ID** | Account id the server uses |

Do **not** tick: Health and Fitness, Financial Info, Location (precise or coarse), Sensitive Info, Contacts, Browsing History, Search History, Usage Data (product interaction, advertising data), Diagnostics (crash data, performance data), Identifiers > **Device ID**, Surroundings, Body, Other Data.

Notes for the unusual ones:
- **Search History:** the search text is sent to the server only to return results and is not stored as a profile. If you decide a reviewer could read it differently, ticking it (App Functionality, linked: No, tracking: No) is harmless.
- **Device ID:** becomes Yes only if you register push tokens. The backend has the table; the app does not call it.
- **Server logs / IP address:** every HTTPS request shows an IP address to the server for security and rate limiting. Apple's questionnaire is about data you collect and use; if your server or proxy keeps IP logs for more than the request, ask your developer and tick Identifiers/Usage as needed. **OWNER-TODO: confirm with whoever runs the server.**

## 3. For every ticked type, answer the same three follow-ups

| Follow-up | Answer |
|---|---|
| How is this data used? (purposes) | **App Functionality** only. Tick nothing else (no Analytics, no Product Personalization, no Third-Party Advertising, no Developer's Advertising or Marketing, no Other Purposes). |
| Is this data linked to the user's identity? | **Yes** (it belongs to their account) |
| Do you or your third-party partners use this data for tracking purposes? | **No** |

"Tracking" means linking data with other companies' data for ads or sharing it with data brokers. Dayfuna does neither.

## 4. Publish

Choose **Publish** at the top right of the App Privacy page. The result on the store page reads "Data Linked to You: Contact Info, User Content, Purchases, Identifiers" and no "Data Used to Track You".

## Cross-check before you submit

- `ios/Dayfuna/PrivacyInfo.xcprivacy` lists exactly these eight types, all linked, App Functionality, no tracking, `NSPrivacyTracking` false, no tracking domains. Required-reason APIs declared: file timestamp (C617.1, 3B52.1), system boot time (35F9.1), user defaults (CA92.1).
- The privacy policy page (`https://dayfuna.com/privacy`) must say the same things (it does after the web changes in `WEB-CHANGES.md` are deployed).
- Xcode: after you archive, **Organizer > your archive > Generate Privacy Report** shows the combined manifests. Compare it with this page.
