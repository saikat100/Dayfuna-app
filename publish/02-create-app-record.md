# Step 2: Register the bundle id and create the app record

Time: 10 minutes. Needs Step 1.

## 2a. Register the bundle id (usually automatic)

1. https://developer.apple.com/account > find the section named **Certificates, Identifiers & Profiles** > **Identifiers** > the plus button.
2. Choose **App IDs** > **App** > Continue.
3. Description: `Dayfuna`. Bundle ID: choose **Explicit** and enter exactly `com.dayfuna.app`.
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
| Bundle ID | `com.dayfuna.app` (appears in the list after 2a) |
| SKU | Any private id that is never shown. Suggestion: `dayfuna-ios` |
| User Access | Full Access |

3. Create. The app page opens. On the left you will see **iOS App** with a version `1.0 Prepare for Submission`, and **App Information**, **Pricing and Availability**, **App Privacy** below it.

## iPhone only (decided for v1)

The Xcode project is now iPhone-only (`TARGETED_DEVICE_FAMILY = 1`). Because of that, App Store Connect will **not** ask for iPad screenshots and Apple will not review the app on iPad. An iPhone-only app can still be installed on an iPad in a compatibility window, but that is not a listing option you need to handle. Add iPad later in a new version (you then need iPad 13-inch screenshots, 2064x2752).
