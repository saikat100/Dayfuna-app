# Step 8: If Apple rejects the app

Do not panic and do not resubmit blindly. Open **App Store Connect > the app > App Review > Resolution Center**, read the exact guideline number, fix, then reply in the same thread (or upload a new build if code changed). Below are the likeliest reasons for Dayfuna and a ready reply for each. Replace the angle-bracket parts.

## 2.1 App Completeness: could not sign in, no data, features broken

Likely cause: the production server was down or half-deployed, a reviewer account was wrong, or there was no listing. See `PRODUCTION-BLOCKERS.md`.
Reply:
> Thank you for the review. We fixed the production service (it now returns listings and accepts requests) and verified the demo accounts on a real device. Guest: <email> / <password>. Host: <email> / <password> (has an active listing "<title>"). The account for testing deletion: <email> / <password>. Please review again.

## 1.2 User-Generated Content: missing safeguards

Dayfuna has all four things Apple lists: a way to filter, a way to report, a way to block, and published contact information. Make sure the reviewer can find them.
Reply:
> Dayfuna provides: (1) Terms that forbid objectionable content (https://dayfuna.com/terms, section "Content and conduct"); (2) Report: in a conversation tap the menu (three dots) > Report, and on listings and reviews; (3) Block: conversation menu > Block, and Account > Settings > Blocked users to undo; (4) contact: Account > Help and support, support@dayfuna.com. Our team reviews reports and can deactivate users and pause listings. Reviewers can test with the host and guest accounts in the notes.

(Check these menu names in the app before sending; the review notes describe the paths.)

## 5.1.1(v) Account deletion

Reply:
> Account deletion is in the app: Account tab > Delete account (bottom) > enter password > Delete my account. It removes personal data immediately and signs the user out. Deletion is refused only while the account has active bookings, and the screen says so. Web page: https://dayfuna.com/delete-account. Please use the disposable test account <email> / <password> to try it.

## 5.1.1(i) / 5.1.2 Privacy policy or label mismatch

Typical triggers: the policy page still says "Draft", it does not match the App Privacy answers, or a purpose string is vague.
Reply: link the final policy (https://dayfuna.com/privacy) and state: "The app collects name, email, optional phone, user content (photos, messages, reviews, documents), booking records and a user id for app functionality only. No tracking, no analytics, no advertising identifier. Camera and photo access are requested only when the user chooses to add a document or listing photo."

## 4.0 Design / 4.2 Minimum functionality ("web wrapper")

Reply:
> Dayfuna is a native app (React Native) with native navigation, search and filters, a booking-request flow with availability calendar, in-app messaging, document upload with the camera and photo library, and a host mode to manage listings and requests. The only web content is the Terms and Privacy pages.

## 3.1.1 In-App Purchase

Reply:
> Dayfuna does not sell digital goods. Users request stays and trips (physical-world services) from hosts; payment is arranged between guest and host outside the app and the app has no payment SDK or checkout. Guideline 3.1.3(e) applies to goods and services consumed outside the app.

## 4.8 Sign in with Apple

Reply: "The app uses only its own email and password sign-in and no third-party or social login, so Sign in with Apple is not required."

## 2.3 Metadata mismatch (screenshots, description, name, subtitle)

Typical triggers: screenshots with stock or unrelated photos, claims not in the app, GlobeAdmit text, "iPad" mentions, the name differing from the app.
Fix: re-capture with real production listings, remove anything not in the app, keep the name and subtitle identical to the app (`Dayfuna`). Reply with what you changed and the new screenshots.

## 5.1.1 Camera / photo permission strings

Strings now read: "Dayfuna uses the camera so you can photograph a document for a booking or a photo for your listing." and "Dayfuna accesses your photos so you can attach a document to a booking or add photos to your listing." If Apple still objects, reply naming the screens (Trips > a booking > Documents; Host > listing > Photos).

## Always

- Reply in the same Resolution Center thread within a few days. Be short, factual and polite.
- If you disagree, use **Appeal** (App Review Board) only after you have checked the guideline text.
- A new build is needed only if code or the binary's metadata changed. Metadata-only fixes can be resubmitted without a new build.
