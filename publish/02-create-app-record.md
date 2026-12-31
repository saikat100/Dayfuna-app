# Step 2: Register the bundle id and create the app record

Time: 10 minutes. Needs Step 1.

## 2a. Register the bundle id (usually automatic)

1. https://developer.apple.com/account > find the section named **Certificates, Identifiers & Profiles** > **Identifiers** > the plus button.
2. Choose **App IDs** > **App** > Continue.
3. Description: `Dayfuna`. Bundle ID: choose **Explicit** and enter exactly `com.dayfuna.dayfuna`.
4. Capabilities: leave everything unchecked. Do **not** enable Push Notifications (the app has no push yet). Associated Domains only if you later switch on universal links.
5. Continue > Register.

If you let Xcode manage signing (Step 6) it creates this for you; doing it by hand is also fine.

## 2b. Create the app in App Store Connect

1. https://appstoreconnect.apple.com > **Apps** > the plus button > **New App**.
2. Fill in:

| Field | Value |
|---|---|
| Platforms | iOS only (do not tick macOS or visionOS) |
| Name | `Dayfuna` (from `text/name.txt`). It must be unique in the whole App Store: if Apple says it is taken, use `Dayfuna: Stays in Bangladesh` (29 characters) or similar. |
| Primary Language | English (U.S.) |
| Bundle ID | `com.dayfuna.dayfuna` (appears in the list after 2a) |
| SKU | Any private id that is never shown. Suggestion: `dayfuna-ios` |
| User Access | Full Access |

3. Create. The app page opens. On the left you will see **iOS App** with a version `1.0 Prepare for Submission`, and **App Information**, **Pricing and Availability**, **App Privacy** below it.

## iPhone and iPad (as distributed)

The build that was uploaded targets iPhone **and** iPad (`TARGETED_DEVICE_FAMILY = "1,2"`, bundle id `com.dayfuna.dayfuna`, version 2.0.0, build 101). Because of that, App Store Connect asks for **iPad 13-inch screenshots** too, and Apple reviews the app on iPad. The iPad layouts have not been checked on a real iPad here, so test before submitting. To go iPhone-only instead, set `TARGETED_DEVICE_FAMILY = 1` and remove `UISupportedInterfaceOrientations~ipad` from `Info.plist`, then upload a new build.
