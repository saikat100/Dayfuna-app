# Step 1: Apple Developer account and access (mostly done)

Time: the account exists already; the agreements and (if needed) inviting the developer take about 30 minutes.
Cost: 99 USD per year (price can vary by region; it is shown in your local currency during sign-up).
Source (read 2026-12-31): https://developer.apple.com/help/account/membership/program-enrollment/

## Your account today (read from Xcode on this Mac)

This is the **client's** Apple Developer account, and you work on it as the developer. Xcode on this Mac is signed in with the Apple ID that owns team **`27B3RZQ3N3`**, a **paid Individual** team named **"Abu Nabi"**. The project is already set to this team (automatic signing), so building, archiving and uploading can be done from this Mac.

**CONFIRMED by the owner: the App Store publisher ("Seller") name is "Abu Nabi".** An Individual account shows the legal personal name, never a company name; the copyright line should use the same name (`text/copyright.txt`). Switching later to a company name would need a new Organization enrolment (D-U-N-S number) and a new Team ID, and then the project, `ios/ExportOptions.plist` and `store/web/apple-app-site-association` must be updated.

## Working on a client's Apple account (developer workflow)

Who owns what:
- The **client owns** the Apple Account (the Account Holder), the Developer Program membership, the App Store Connect app record, the agreements, and every login. The developer should never own the Apple ID the app is published under, or the client cannot recover it. Never put the developer's personal Apple ID as the Account Holder.
- The client's **legal name appears as the seller** on the App Store.

Give the developer access (done by the client, who is the Account Holder):
1. The developer creates or uses their own Apple Account and turns on **two-factor authentication** (required).
2. The client opens https://appstoreconnect.apple.com > **Users and Access** > the plus button, enters the developer's name and email, and chooses a role: **App Manager** (create and edit the app, upload builds, TestFlight, submit for review) or **Admin** (also manages users). Tick the app(s) or all apps. Also give **Developer** access if the console shows it as a separate permission (Xcode certificates and profiles), or a role that includes it.
3. The developer accepts the **email invitation**, signs in to App Store Connect and to https://developer.apple.com/account, and adds the Apple ID in Xcode: **Xcode > Settings > Accounts > plus**.
4. If instead you keep using the client's own Apple ID on this Mac (as now), the client must be told that anyone using this Mac can act as the Account Holder.

Roles and agreements (Apple's help pages for these could not be fetched on 2026-12-31, so this is general knowledge: confirm in the console):
- **Agreements, tax and banking** are accepted and filled in by the **Account Holder** only. Dayfuna is **free with no in-app purchase**, so only the **Free Apps** agreement is needed (no bank or tax details); the Paid Apps agreement only matters for paid apps.
- App Manager and Developer roles cannot accept legal agreements.

Business details the **client must supply** (values marked `TODO(owner)`; they must be the client's real business details, not the developer's):
- the **support email** that is really monitored (`support@dayfuna.com` is published in the app and website: confirm),
- the **copyright line** (`2026 Abu Nabi` if the personal legal name is right),
- the **App Review contact** (a person who answers Apple: name, phone, email),
- who owns the **privacy policy** and Terms (the client decides the final legal text and removes the "Draft" notice),
- the reviewer accounts' mailboxes.

## Individual or organisation?

| | Individual | Organisation |
|---|---|---|
| Name shown as "Seller" on the App Store | Your personal legal name | The legal company name |
| Needs | Apple Account with two-factor authentication, legal age, your own payment card. Apple may ask for a government photo ID. | A legal entity (no DBAs, trade names or branches), a **D-U-N-S number**, someone with legal authority to sign, a work email on the company domain, a public company website on that domain |
| Speed | Fast | Slow |

This account is already an **Individual** one (confirmed). The rest of this table matters only if the client later wants a company as the seller.

## Steps (enrolment: already done for this account; kept for reference)

1. Create or choose the Apple Account you will use for the company. Turn on two-factor authentication (Apple Account settings).
2. Go to https://developer.apple.com/programs/enroll/ and sign in. (Or use the **Apple Developer** app on an iPhone.)
3. Choose **Individual** or **Organization**.
4. Organisation only: enter the legal entity name and **D-U-N-S number**. Get a free D-U-N-S number from Dun and Bradstreet if you have none (Apple's enrolment page links to a lookup). Apple Developer Support will phone or email to verify. You can pay only after they confirm.
5. Pay the 99 USD membership. If nothing arrives within 24 hours, contact Apple Developer Support with your Enrollment ID.
6. When approved, sign in at https://developer.apple.com/account. Find the section named **Membership details** and copy your **Team ID** (10 letters and digits). Keep it: `DAYFUNA_IOS_TEAM_ID=<TeamID>` is used by `scripts/release/ios-archive.sh` and `scripts/release/preflight.sh`.

## Agreements, tax and banking (needed even for a free app)

1. Open https://appstoreconnect.apple.com and sign in with the same Apple Account.
2. Find the section named **Business** (older consoles: **Agreements, Tax, and Banking**).
3. Accept the **Free Apps** agreement (the Paid Apps agreement is only needed if you sell things in the app; Dayfuna does not).
4. Fill in the contact and legal entity details it asks for. You do not need bank details for a free app.

## Roles (organisation)

In App Store Connect find **Users and Access**. Give the person who submits the app the **App Manager** (or Admin) role. The **Account Holder** must accept the agreements.

## Done when

- You can sign in to https://appstoreconnect.apple.com and see **Apps**.
- You have the 10-character Team ID.
- The Free Apps agreement shows **Active**.
