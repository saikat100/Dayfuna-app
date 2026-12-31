# Step 7: Submit for review

Do this only when `CHECKLIST.md` has no OWNER-TODO or BLOCKED left that matters. A rejection costs days.

## Final production test (30 minutes, on a real iPhone, with the TestFlight build)

1. Open the app signed out: Home shows real listings and photos (not placeholders or errors).
2. Search "Dhaka", open a listing, see price and calendar.
3. Sign in with the **reviewer guest**. Request a booking. See it under Trips.
4. Sign in with the **reviewer host**: Account > Switch to hosting. Today, Listings, Bookings load. Confirm or decline the request.
5. Messages: send one message each way.
6. Report a message and block a user (Guideline 1.2). Account > Settings > Blocked users shows the person; unblock.
7. Account > Help and support, Terms, Privacy: pages load.
8. With the **disposable guest** (no active bookings): Account > Delete account > password > confirm. It signs out and you cannot sign in again.
9. Open https://dayfuna.com/privacy, /terms, /contact, /delete-account in a browser: all real pages, and no "Draft" notice (see `WEB-CHANGES.md`).

## Submit

1. App Store Connect > the app > **iOS App** > **1.0 Prepare for Submission**. Check every field of `05-version-page.md`, including the Build.
2. Top right: **Add for Review** (older: Submit for Review). A page lists missing items; fix them.
3. Answer the final questions (Advertising Identifier: **No**; content rights; export compliance) as in `05-version-page.md`.
4. **Submit to App Review**. Status becomes **Waiting for Review**, then **In Review**, then **Pending Developer Release** (manual release) or **Ready for Distribution**.

Typical wait: 24 to 48 hours (Apple says most reviews finish within 24 hours; the first review of a new app can take longer).

## While it is in review

- Keep the production server up and the reviewer accounts valid. Check your email and the **Resolution Center** (App Store Connect > the app > **App Review**).
- Do not delete or change reviewer accounts or listings.

## After approval

- With manual release: **Release This Version** when you are ready.
- The app page appears on the App Store within a few hours. Check it, install it, and confirm the screenshots and text match what you submitted.
