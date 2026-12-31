#!/usr/bin/env bash
# Release readiness gate. Prints a PASS/FAIL/WARN table; exit 1 if anything FAILs.
#
#   scripts/release/preflight.sh            # everything (a few minutes: tsc, lint, jest, 2 bundles)
#   scripts/release/preflight.sh --quick    # static checks only (no tsc/lint/test/bundles)
#
# FAIL includes owner TODOs (team id, keystore, TODO(owner) in metadata and web
# drafts) on purpose: the table must be all PASS before you submit.
# WARN = worth a look, not blocking. SKIP = not checked (quick mode).
set -uo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
cd "$REPO_ROOT"
QUICK=0; [[ "${1:-}" == "--quick" ]] && QUICK=1

ROWS=(); NFAIL=0; NWARN=0
add() { # status name detail
  ROWS+=("$1|$2|$3")
  [[ "$1" == FAIL ]] && NFAIL=$((NFAIL + 1))
  [[ "$1" == WARN ]] && NWARN=$((NWARN + 1))
  return 0
}
TMP="$(mktemp -d "${TMPDIR:-/tmp}/dayfuna-preflight.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT

# 1. versions ----------------------------------------------------------------
V="$(read_pkg_version)"; B="$(read_android_code)"
bad=""
for x in $(read_ios_versions); do [[ "$x" == "$V" ]] || bad+="iOS MARKETING_VERSION=$x "; done
for x in $(read_ios_builds); do [[ "$x" == "$B" ]] || bad+="iOS build=$x(android $B) "; done
[[ "$(read_android_name)" == "$V" ]] || bad+="Android versionName=$(read_android_name) "
[[ "$(read_env_version)" == "$V" ]] || bad+="env.ts APP_VERSION=$(read_env_version) "
[[ "$(read_env_build)" == "$B" ]] || bad+="env.ts APP_BUILD=$(read_env_build) "
valid_semver "$V" || bad+="package.json version '$V' not X.Y.Z "
if [[ -z "$bad" ]]; then add PASS "Version agreement" "$V (build $B) in package.json, Xcode, Gradle, env.ts"; else add FAIL "Version agreement" "$bad(package.json=$V)"; fi

# 2. production API URL in release --------------------------------------------
REL_LINE="$(grep -E "^\s*: '" "$ENV_TS" | head -1 || true)"
if [[ "$REL_LINE" == *"https://dayfuna.com/api/v1"* && "$REL_LINE" != *localhost* && "$REL_LINE" != *10.0.2.2* ]]; then
  add PASS "Release API URL" "https://dayfuna.com/api/v1 (non-__DEV__ branch of env.ts)"
else
  add FAIL "Release API URL" "non-__DEV__ branch of src/config/env.ts is not https://dayfuna.com/api/v1: ${REL_LINE:-not found}"
fi

# 3. cleartext off -------------------------------------------------------------
c=""
grep -q 'usesCleartextTraffic="true"' android/app/src/main/AndroidManifest.xml 2>/dev/null && c+="main AndroidManifest sets cleartext=true; "
[[ -d android/app/src/release ]] && grep -rq 'usesCleartextTraffic="true"' android/app/src/release 2>/dev/null && c+="release source set enables cleartext; "
/usr/libexec/PlistBuddy -c "Print :NSAppTransportSecurity:NSAllowsArbitraryLoads" ios/Dayfuna/Info.plist 2>/dev/null | grep -qi true && c+="iOS NSAllowsArbitraryLoads=true; "
if [[ -z "$c" ]]; then add PASS "Cleartext off" "ATS arbitrary loads false; Android uses the RN placeholder (false in release). Merged manifest not inspected (no Gradle here)"; else add FAIL "Cleartext off" "$c"; fi

# 4. debug-only code -----------------------------------------------------------
d=""
[[ -d src/dev ]] && d+="src/dev exists; "
hits="$(grep -rnE "ShotDriver|shotNav|dev-driver|__DEV_DRIVER__" src App.tsx index.js 2>/dev/null | head -3 || true)"
[[ -n "$hits" ]] && d+="driver leftovers: $hits; "
unexpected="$(grep -rln "__DEV__" src App.tsx index.js 2>/dev/null | grep -vE "src/config/env.ts|src/navigation/(RootNavigator|types).ts|src/screens/(account/AccountScreen|dev/DesignGalleryScreen).tsx|__tests__|\.test\." || true)"
[[ -n "$unexpected" ]] && d+="unexpected __DEV__ in: $(echo "$unexpected" | tr '\n' ' '); "
if [[ -z "$d" ]]; then add PASS "No debug-only code" "no driver leftovers; __DEV__ only in env.ts, DesignGallery route/row"; else add FAIL "No debug-only code" "$d"; fi

# 5. privacy manifest ----------------------------------------------------------
if [[ -f ios/Dayfuna/PrivacyInfo.xcprivacy ]] && plutil -lint ios/Dayfuna/PrivacyInfo.xcprivacy >/dev/null 2>&1 && grep -q PrivacyInfo.xcprivacy "$PBXPROJ"; then
  add PASS "Privacy manifest" "PrivacyInfo.xcprivacy valid and in the Xcode project"
else add FAIL "Privacy manifest" "ios/Dayfuna/PrivacyInfo.xcprivacy missing, invalid or not in project.pbxproj"; fi

# 6. permission strings --------------------------------------------------------
p=""
for k in NSCameraUsageDescription NSPhotoLibraryUsageDescription; do
  val="$(/usr/libexec/PlistBuddy -c "Print :$k" ios/Dayfuna/Info.plist 2>/dev/null || true)"
  [[ ${#val} -ge 20 ]] || p+="$k missing/too short; "
done
/usr/libexec/PlistBuddy -c "Print :NSLocationWhenInUseUsageDescription" ios/Dayfuna/Info.plist >/dev/null 2>&1 && p+="unused location string present; "
[[ "$(/usr/libexec/PlistBuddy -c "Print :ITSAppUsesNonExemptEncryption" ios/Dayfuna/Info.plist 2>/dev/null)" == "false" ]] || p+="ITSAppUsesNonExemptEncryption is not false; "
grep -q 'android.permission.INTERNET' android/app/src/main/AndroidManifest.xml || p+="Android INTERNET permission missing; "
if [[ -z "$p" ]]; then add PASS "Permission strings" "camera + photo library strings, encryption flag, INTERNET"; else add FAIL "Permission strings" "$p"; fi

# 7. icons ---------------------------------------------------------------------
i=""
for f in assets/store/ios-icon-1024.png ios/Dayfuna/Images.xcassets/AppIcon.appiconset/icon-1024.png publish/assets/app-icon-1024.png; do
  if [[ ! -f "$f" ]]; then i+="$f missing; "; continue; fi
  [[ "$(sips -g pixelWidth "$f" | awk '/pixelWidth/{print $2}')" == 1024 ]] || i+="$f not 1024px; "
  [[ "$(sips -g hasAlpha "$f" | awk '/hasAlpha/{print $2}')" == no ]] || i+="$f has an alpha channel (App Store rejects); "
done
if [[ -z "$i" ]]; then add PASS "iOS icon 1024, no alpha" "3 copies checked"; else add FAIL "iOS icon 1024, no alpha" "$i"; fi
g=""
[[ -f store/assets/play-icon-512.png && "$(sips -g pixelWidth store/assets/play-icon-512.png | awk '/pixelWidth/{print $2}')" == 512 ]] || g+="play-icon-512 missing/wrong size; "
[[ -f store/assets/feature-graphic-1024x500.png && "$(sips -g pixelHeight store/assets/feature-graphic-1024x500.png | awk '/pixelHeight/{print $2}')" == 500 ]] || g+="feature graphic missing/wrong size; "
if [[ -z "$g" ]]; then add PASS "Play graphics" "512 icon and 1024x500 feature graphic present"; else add FAIL "Play graphics" "$g (node scripts/brand/generate-store-assets.js)"; fi

# 8. secrets in tracked files ----------------------------------------------------
s=""
tracked="$(git ls-files 2>/dev/null || true)"
bad_files="$(printf '%s\n' "$tracked" | grep -E '\.(jks|keystore|p12|p8|pem|mobileprovision|cer)$|(^|/)\.env($|\.)|google-services\.json|GoogleService-Info\.plist' | grep -vE '^android/app/debug\.keystore$|\.env\.example$' || true)"
[[ -n "$bad_files" ]] && s+="secret-type files tracked: $(echo "$bad_files" | tr '\n' ' '); "
patt="$(printf '%s\n' "$tracked" | grep -vE '\.(png|jpg|ttf|keystore|lock)$|package-lock.json' | tr '\n' '\0' | xargs -0 grep -InE 'BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|AKIA[0-9A-Z]{16}|DAYFUNA_UPLOAD_(STORE|KEY)_PASSWORD *= *[^ $]|(storePassword|keyPassword) +["'"'"'][^"'"'"']{6,}' 2>/dev/null | grep -vE 'debug.keystore|android/app/build.gradle:[0-9]+: +(storePassword|keyPassword) .android.' | grep -vE 'scripts/release/|STORE_LISTING.md|PUBLISHING.md|MOBILE.md|store/' | head -3 || true)"
[[ -n "$patt" ]] && s+="secret-looking text: $patt; "
if [[ -z "$s" ]]; then add PASS "No secrets in tracked files" "no keystores/.env/keys tracked (debug.keystore is the standard public debug key)"; else add FAIL "No secrets in tracked files" "$s"; fi
demo="$(printf '%s\n' "$tracked" | grep -E '\.(md|ts|tsx|js|sh)$' | tr '\n' '\0' | xargs -0 grep -l 'Demo@12345' 2>/dev/null | tr '\n' ' ' || true)"
[[ -n "$demo" ]] && add WARN "Local demo password in docs" "mentioned in: $demo(local seed only; never use for production accounts)"

# 9. owner values ------------------------------------------------------------------
TEAM_ID="${DAYFUNA_IOS_TEAM_ID:-$(sed -n 's/.*DEVELOPMENT_TEAM = \([A-Z0-9]*\);.*/\1/p' "$PBXPROJ" | sort -u | head -1)}"
if [[ "$TEAM_ID" =~ ^[A-Z0-9]{10}$ ]] && ! grep -q "DEVELOPMENT_TEAM = ;" "$PBXPROJ"; then add PASS "iOS team id" "$TEAM_ID (DEVELOPMENT_TEAM in Xcode project; ExportOptions teamID: $(sed -n '/teamID/{n;s/.*<string>\(.*\)<\/string>.*/\1/p;}' ios/ExportOptions.plist))"; else add FAIL "iOS team id" "no DEVELOPMENT_TEAM in the Xcode project and DAYFUNA_IOS_TEAM_ID not set"; fi
STORE="${DAYFUNA_UPLOAD_STORE_FILE:-$(read_gradle_prop DAYFUNA_UPLOAD_STORE_FILE || true)}"
[[ -z "$STORE" && -f "$SIGNING_ENV" ]] && STORE="$(sed -n 's/^DAYFUNA_UPLOAD_STORE_FILE=//p' "$SIGNING_ENV")"
if [[ -n "$STORE" && -f "$STORE" ]]; then add PASS "Android upload keystore" "$STORE"; else add FAIL "Android upload keystore" "not configured (scripts/release/android-keystore.sh)"; fi
if find_java_home >/dev/null 2>&1; then add PASS "JDK" "found"; else add FAIL "JDK" "none (Android Studio bundles one); Android has never been built here"; fi
if find_android_sdk >/dev/null 2>&1 || grep -qs '^sdk.dir=' android/local.properties; then add PASS "Android SDK" "found"; else add FAIL "Android SDK" "not found; Gradle cannot run on this Mac"; fi
if scripts/release/validate-metadata.sh --strict >"$TMP/meta.log" 2>&1; then add PASS "Store metadata" "limits ok, no TODOs"; else add FAIL "Store metadata" "$(tail -1 "$TMP/meta.log"); run scripts/release/validate-metadata.sh"; fi
todo_web="$(grep -rl 'TODO' store/web/apple-app-site-association store/web/assetlinks.json 2>/dev/null | tr '\n' ' ' || true)"
if [[ -z "$todo_web" ]]; then add PASS "Association files" "no placeholders"; else add FAIL "Association files" "placeholders in: $todo_web(Team ID / SHA-256)"; fi
if ls publish/assets/screenshots/iphone-6.9/*.png >/dev/null 2>&1; then add WARN "Screenshots" "publish/assets/screenshots/iphone-6.9 present, but from LOCAL demo data: re-capture against production data (publish/CHECKLIST.md); Android phone set is still resized iPhone frames"; else add FAIL "Screenshots" "none in publish/assets/screenshots/iphone-6.9 (scripts/release/capture-screenshots.sh, then node scripts/brand/generate-screenshots.js)"; fi
fam="$(grep -o 'TARGETED_DEVICE_FAMILY = [^;]*' "$PBXPROJ" | sort -u | tr '\n' ' ')"
if [[ "$fam" == "TARGETED_DEVICE_FAMILY = 1 " ]] && ! /usr/libexec/PlistBuddy -c "Print :UISupportedInterfaceOrientations~ipad" ios/Dayfuna/Info.plist >/dev/null 2>&1; then add PASS "iPhone-only (v1)" "TARGETED_DEVICE_FAMILY = 1, no iPad orientations: no iPad screenshots or iPad review needed"; else add FAIL "iPhone-only (v1)" "iPad still enabled ($fam): App Store Connect would require iPad 13in screenshots"; fi
code="$(curl -s -m 10 -o /dev/null -w '%{http_code}' https://dayfuna.com/api/v1/services/cities 2>/dev/null || true)"
code2="$(curl -s -m 10 -o /dev/null -w '%{http_code}' 'https://dayfuna.com/api/v1/services?limit=1' 2>/dev/null || true)"
if [[ "$code" == 200 && "$code2" == 200 ]]; then add PASS "Production backend routes" "/services and /services/cities answer 200 on dayfuna.com"; else add FAIL "Production backend routes" "dayfuna.com: /services/cities=$code, /services=$code2 (expect 200). Apple reviewers hit production: see publish/PRODUCTION-BLOCKERS.md"; fi

# 10. toolchain gates ----------------------------------------------------------------
run_gate() { # name cmd...
  local name="$1"; shift
  if [[ $QUICK -eq 1 ]]; then add SKIP "$name" "--quick"; return; fi
  if "$@" >"$TMP/gate.log" 2>&1; then add PASS "$name" "ok"; else add FAIL "$name" "$(tail -3 "$TMP/gate.log" | tr '\n' ' ')"; fi
}
run_gate "tsc --noEmit" npx tsc --noEmit
run_gate "eslint" npm run lint --silent
run_gate "jest" npx jest --silent
bundle() { npx react-native bundle --platform "$1" --dev false --entry-file index.js --bundle-output "$TMP/$1.bundle" --assets-dest "$TMP/assets-$1" --reset-cache; }
run_gate "iOS release JS bundle" bundle ios
run_gate "Android release JS bundle" bundle android
if [[ $QUICK -eq 0 && -f "$TMP/ios.bundle" ]]; then
  if grep -qE "localhost:8000|10\.0\.2\.2" "$TMP/ios.bundle" "$TMP/android.bundle" 2>/dev/null; then add WARN "Dev hosts in release bundle" "dev URL strings survive in the JS bundle (dead branch); harmless unless __DEV__ is true. Confirm in a Release build"; fi
fi

# table ------------------------------------------------------------------------------------
printf '\n%-6s  %-30s  %s\n' STATUS CHECK DETAIL
printf '%-6s  %-30s  %s\n' ------ ------------------------------ ------
for r in "${ROWS[@]}"; do
  IFS='|' read -r st nm dt <<<"$r"
  col=""; case "$st" in PASS) col="$C_GRN";; FAIL) col="$C_RED";; WARN) col="$C_YEL";; *) col="$C_DIM";; esac
  printf '%s%-6s%s  %-30s  %s\n' "$col" "$st" "$C_OFF" "$nm" "$dt"
done
printf '\n%d FAIL, %d WARN\n' "$NFAIL" "$NWARN"
[[ $NFAIL -eq 0 ]]
