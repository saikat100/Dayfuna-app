# Step 6: Build, sign and upload

Needs Step 1 (Team ID) and Step 2 (app record). Time: 30 to 60 minutes the first time. Run on your Mac with Xcode installed.

## Signing check already done (2026-12-31)

A Release build for a device (`-sdk iphoneos`, `-allowProvisioningUpdates`, team `27B3RZQ3N3`) **succeeded** on this Mac. Xcode signed it with the identity "Apple Development: Abu Nabi" and the wildcard profile "iOS Team Provisioning Profile: *" (a development profile that works for any bundle id). That proves Xcode can reach the account. It does **not** prove App Store signing: the first archive/export with `ios-archive.sh` (`-allowProvisioningUpdates`) must create the **Apple Distribution** certificate, the explicit App ID `com.dayfuna.dayfuna` and an App Store profile; if the account has a limit or a permission problem, that is where it will show.

## Before you build

1. **Production backend must work** (`PRODUCTION-BLOCKERS.md`). The Release build talks only to `https://dayfuna.com/api/v1`.
2. Version and build: the app is `1.0.0` build `1`. Every upload of the same version needs a **higher build number** than the last one. To change: `scripts/release/bump-version.sh 1.0.0 2` (updates Xcode, Gradle, `package.json`, `env.ts` together).
3. Run the gate: `DAYFUNA_IOS_TEAM_ID=<TeamID> scripts/release/preflight.sh`. Read every FAIL. Items that need you (team id, Android keystore, owner TODOs) are expected to fail until you fill them in; Android rows do not matter for iOS.

## Option A: the script (recommended)

```bash
cd "/Users/saikathossain/Documents/client projects/DayfunaMobileApp"
DAYFUNA_IOS_TEAM_ID=ABCDE12345 scripts/release/ios-archive.sh
```
It archives the Release build for "Any iOS Device", signs it automatically with your team, and writes `ios/build/export/Dayfuna.ipa`. Xcode must be signed in to your Apple Account first (**Xcode > Settings > Accounts** > plus > Apple ID).

Upload the `.ipa` with **Transporter** (free, Mac App Store): sign in, drag `Dayfuna.ipa` in, click **Deliver**. Or let the script upload directly: `DAYFUNA_IOS_UPLOAD=1 DAYFUNA_IOS_TEAM_ID=ABCDE12345 scripts/release/ios-archive.sh`.

## Option B: Xcode by hand

1. Open `ios/Dayfuna.xcworkspace` (never the `.xcodeproj`).
2. Select the target **Dayfuna** > **Signing & Capabilities**: tick **Automatically manage signing**, choose your **Team**. Bundle Identifier must be `com.dayfuna.dayfuna`. Add no capabilities (no push, no Associated Domains yet).
3. Top bar: scheme **Dayfuna**, destination **Any iOS Device (arm64)**.
4. **Product > Archive**. When the Organizer opens: **Distribute App > App Store Connect > Upload**, accept the defaults ("Automatically manage signing", upload symbols).
5. Fix any "Missing compliance" or privacy manifest warning it reports.

## After the upload

1. Wait for the email "App Store Connect: your build has finished processing" (5 to 30 minutes).
2. App Store Connect > your app > **TestFlight**. The build appears under **iOS Builds**. If it says **Missing Compliance**, click **Manage** and answer: encryption **No** to non-exempt (the app sets `ITSAppUsesNonExemptEncryption = false`, so this normally does not appear).
3. **TestFlight internal test (do this before submitting):** **Internal Testing** > plus > create a group, add yourself (an App Store Connect user) and your testers. Install **TestFlight** on an iPhone, accept the invite and test the production paths: browse, search, a listing, sign in as guest and host, request a booking, message, Delete account (with the disposable account), Report and Block, Help and support, Terms and Privacy.
4. Then go to `05-version-page.md` field 10 **Build**: click the plus, pick this build.

## If something fails

| Symptom | Fix |
|---|---|
| "No signing certificate" or "No profiles" | Xcode > Settings > Accounts > select the team > **Manage Certificates** > plus > Apple Distribution. Re-run. |
| "Bundle identifier is not available" | The id is registered to another team. Check Step 2a. |
| "Invalid Pre-Release Train" / build number already used | Raise the build number (`bump-version.sh`). |
| `ios/Pods missing` | `cd ios && bundle exec pod install` |
| Upload says an icon has alpha | Not possible here: `publish/assets/app-icon-1024.png` and the asset catalog icon are checked RGB, no alpha. |
| ITMS-90683 "Missing purpose string" | Info.plist has camera and photo strings; a new library may add one. Report the key name and add a clear sentence. |
