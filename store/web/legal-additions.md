# Exact paragraph additions for the web Terms and Privacy pages (DayfunaFrontend)

Draft wording, plain English like the existing pages. Have the owner or legal
adviser review it. Lines marked TODO(owner) are facts only the business knows:
fill them in or delete the sentence; never publish a TODO. Also remove the
"Draft: pending legal review" notice from both pages before store submission
(the app hides it, the stores' reviewers may open the page in a browser).

## src/pages/info/Terms.tsx: add a section "Content and conduct" (App Store Guideline 1.2)

```tsx
<h2>Content and conduct</h2>
<p>
  Listings, photos, reviews, messages and documents on Dayfuna are posted by users. You must not post
  content that is illegal, abusive, harassing, hateful, sexually explicit, violent, misleading or spam, or
  that you do not have the right to share. Do not use messages to ask for payment outside the arrangements
  shown in a booking, or to collect other people's personal information.
</p>
<ul>
  <li>You can report a message, review, listing or user from inside the Dayfuna app, and block a user so they can no longer message you.</li>
  <li>We may remove content and suspend or close accounts that break these terms, with or without notice where there is a risk to others.</li>
  <li>To report something outside the app, email <a href="mailto:support@dayfuna.com">support@dayfuna.com</a>. TODO(owner): state who reviews reports and the response time you can actually keep.</li>
</ul>
```

Also add to "Accounts": `<li>You can delete your account in the app (Account, then Delete account) or by following the steps on the <Link to="/delete-account">delete account page</Link>.</li>`

## src/pages/info/Privacy.tsx

Replace "Information we collect" last bullet and add three paragraphs.

```tsx
<li>On the mobile apps (iOS and Android): sign-in tokens are kept in the device's secure storage (iOS Keychain, Android Keystore-backed storage). Favourites and your appearance choice stay on your device. The apps do not use analytics, advertising or tracking SDKs and do not collect your location.</li>
```

Under "Who can see it", add:

```tsx
<p>
  We use service providers to run Dayfuna. Images you upload (listing photos and profile photos) are stored
  by ImgBB. Emails such as password resets are sent through TODO(owner): name the email provider. They
  process this data on our behalf and not for their own purposes. TODO(owner): confirm this list is complete for production.
</p>
```

Replace "Retention and your choices" with:

```tsx
<h2>Retention, deletion and your choices</h2>
<p>
  You can update your profile in your dashboard or the app. You can delete your account in the app (Account,
  then Delete account) or by following the steps on our <Link to="/delete-account">delete account page</Link>.
  Deletion removes your name, email, password, phone number, profile photo and device tokens and unlinks the
  documents you attached to bookings. We keep booking, payment and commission records, reviews and chat
  messages without your personal details, for the other party and for accounting and legal obligations:
  TODO(owner): state the retention period. TODO(owner): state whether uploaded document files are deleted
  from storage on account deletion (the backend removes the links; the files sit with the storage provider).
  We cannot delete an account while it has active bookings. To ask for a copy of your data or a correction,
  email <a href="mailto:support@dayfuna.com">support@dayfuna.com</a>.
</p>
<p>
  Our servers record the IP address of requests to keep the service secure and to apply rate limits.
  TODO(owner): state how long server and proxy logs are kept.
</p>
```

(`Link` is imported from react-router-dom in Privacy.tsx and Terms.tsx if not already.)

## Note for the owner: a contradiction to resolve

STORE_LISTING.md section 6 says uploaded booking documents are not removed on deletion, but the backend
`CONTEXT.md` ("Account deletion: removed vs retained", newer) says the `booking_documents` rows ARE deleted
while the files stay on the storage host. The drafts above follow the backend. Confirm with engineering, then
make both documents and the live pages say the same thing.
