# Web drafts for the stores (copy into DayfunaFrontend / the server)

Nothing here is deployed. These are ready-to-copy files; this repo never touches `DayfunaFrontend`.

| File | Goes to | Why |
|---|---|---|
| `apple-app-site-association` | served at `https://dayfuna.com/.well-known/apple-app-site-association` (and `https://www.dayfuna.com/...`) | iOS universal links. Replace `TODO_TEAM_ID` with the 10-character Apple Team ID. |
| `assetlinks.json` | served at `https://dayfuna.com/.well-known/assetlinks.json` (and `www`) | Android App Links (`autoVerify` is already in the manifest). Replace both TODO fingerprints. |
| `DeleteAccount.tsx.draft` | `DayfunaFrontend/src/pages/info/DeleteAccount.tsx` | Google Play's Data safety form needs a public deletion URL. Fill every `TODO(owner)` first. |
| `legal-additions.md` | paragraphs for `Terms.tsx` and `Privacy.tsx` | UGC rules (Apple 1.2), in-app deletion, retention, processors. |

## Where files go in the web repo

- Put the two association files in `DayfunaFrontend/public/.well-known/` (Vite copies `public/` to the site root) **or** serve them straight from Nginx. They are not React routes.
- Register the page: in `src/routes/index.tsx` add `const DeleteAccount = lazy(() => import('@/pages/info/DeleteAccount'))` next to the other info pages and a public route `delete-account` inside the same layout as `/privacy`. Link it from the Privacy page and the footer. The URL to give Play is `https://dayfuna.com/delete-account`.
- The draft was written against `InfoPage`, `PaintedFrame` and the `.info-prose` styles; it has not been compiled inside the web repo (run `npm run build` there).

## Nginx notes (the part that usually goes wrong)

- `apple-app-site-association` has no extension. Apple's CDN needs HTTP 200, `Content-Type: application/json`, **no redirect** (also not http to https or apex to www; serve both hosts directly), and no authentication.
- With a SPA fallback (`try_files ... /index.html`) the file would return the app's HTML. Add explicit locations before the fallback:

```nginx
location = /.well-known/apple-app-site-association {
    default_type application/json;
    root /var/www/dayfuna;          # adjust to the web root
    try_files $uri =404;
}
location = /.well-known/assetlinks.json {
    default_type application/json;
    root /var/www/dayfuna;
    try_files $uri =404;
}
```
- Check: `curl -sI https://dayfuna.com/.well-known/apple-app-site-association` must show `200` and `content-type: application/json`. Apple caches through its CDN (can take hours; app reinstall to refetch). Validate with `https://search.developer.apple.com/appsearch-validation-tool` (Apple's tool) or on a device: `xcrun simctl openurl booted https://dayfuna.com/services/<slug>`.
- Android: `adb shell pm get-app-links com.dayfuna.app` should report `verified` for both hosts once the file contains the **Play App Signing** SHA-256 (Play Console > Test and release > App integrity > App signing key certificate). The upload-key fingerprint is printed by `scripts/release/android-keystore.sh`; list it too if you sideload test builds.
- Paths in the AASA mirror `src/navigation/linking.ts`. If a route is added there, add it here.

## Associated Domains entitlement (NOT added to the Xcode project, deliberately)

An Associated Domains entitlement needs a paid team: with a free Personal Team, device builds fail ("Personal development teams do not support the Associated Domains capability"). Without a team the project cannot be signed with it, so it is documented rather than added. When the paid team exists:

1. developer.apple.com > Certificates, Identifiers & Profiles > Identifiers > `com.dayfuna.app` > enable **Associated Domains** (Xcode does this for you with automatic signing).
2. Xcode: open `ios/Dayfuna.xcworkspace`, target Dayfuna > Signing & Capabilities > choose the Team > `+ Capability` > **Associated Domains** > add `applinks:dayfuna.com` and `applinks:www.dayfuna.com`. Xcode creates `ios/Dayfuna/Dayfuna.entitlements` and sets `CODE_SIGN_ENTITLEMENTS` for both configurations. The file's content is:

```xml
<key>com.apple.developer.associated-domains</key>
<array>
  <string>applinks:dayfuna.com</string>
  <string>applinks:www.dayfuna.com</string>
</array>
```
3. Publish the AASA first (or at the same time), then re-archive. Do not enable Push Notifications (not implemented).
