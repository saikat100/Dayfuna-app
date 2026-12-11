#!/usr/bin/env bash
# Builds the signed Play bundle (.aab).
#
#   scripts/release/android-bundle.sh [--unsigned]
#
# Needs a JDK 17+ and the Android SDK (Android Studio provides both). Signing uses
# the properties android/app/build.gradle reads: DAYFUNA_UPLOAD_STORE_FILE,
# DAYFUNA_UPLOAD_STORE_PASSWORD, DAYFUNA_UPLOAD_KEY_ALIAS, DAYFUNA_UPLOAD_KEY_PASSWORD
# (environment, ~/.gradle/gradle.properties, or ~/.dayfuna/signing/dayfuna-upload.env
# created by android-keystore.sh). Without them Gradle would produce an UNSIGNED
# bundle that Play rejects, so this script stops unless --unsigned is given.
# NOTE: Gradle has never run in this workspace (no JDK/SDK on the Mac used so far).
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
cd "$REPO_ROOT"

UNSIGNED=0; [[ "${1:-}" == "--unsigned" ]] && UNSIGNED=1

JH="$(find_java_home || true)"
[[ -n "$JH" ]] || die "no JDK found. Install Android Studio (it bundles one at '$ANDROID_STUDIO_JBR') or a JDK 17+ and set JAVA_HOME."
export JAVA_HOME="$JH"
SDK="$(find_android_sdk || true)"
if [[ -z "$SDK" && -f android/local.properties ]] && grep -q '^sdk.dir=' android/local.properties; then SDK="set in local.properties"; fi
[[ -n "$SDK" ]] || die "Android SDK not found. Install Android Studio and open it once (SDK Manager installs the SDK to ~/Library/Android/sdk), or set ANDROID_HOME."
[[ "$SDK" == "set in local.properties" ]] || export ANDROID_HOME="$SDK"

# Pick up signing values: env first, then the env file, then gradle.properties.
if [[ -z "${DAYFUNA_UPLOAD_STORE_FILE:-}" && -f "$SIGNING_ENV" ]]; then
  set -a; # shellcheck disable=SC1090
  . "$SIGNING_ENV"; set +a
fi
STORE="${DAYFUNA_UPLOAD_STORE_FILE:-$(read_gradle_prop DAYFUNA_UPLOAD_STORE_FILE || true)}"
if [[ $UNSIGNED -eq 0 ]]; then
  [[ -n "$STORE" ]] || die "upload key not configured. Run scripts/release/android-keystore.sh (or pass --unsigned for a local test build)."
  [[ -f "$STORE" ]] || die "keystore not found at $STORE"
  for k in DAYFUNA_UPLOAD_STORE_PASSWORD DAYFUNA_UPLOAD_KEY_ALIAS DAYFUNA_UPLOAD_KEY_PASSWORD; do
    [[ -n "${!k:-}" || -n "$(read_gradle_prop "$k" || true)" ]] || die "$k is not set (env or ~/.gradle/gradle.properties)"
  done
else
  warn "Building UNSIGNED: Play will not accept this artifact."
fi

info "Version $(read_android_name), versionCode $(read_android_code)"
(cd android && ./gradlew clean bundleRelease) || die "Gradle failed (see output above)"
AAB="android/app/build/outputs/bundle/release/app-release.aab"
[[ -f "$AAB" ]] || die "expected $AAB was not produced"
ok "Bundle: $REPO_ROOT/$AAB ($(du -h "$AAB" | cut -f1))"

cat <<MSG
Verify:
  jarsigner -verify -verbose -certs $AAB | tail -5        # signed by your upload key (JDK tool)
  bundletool validate --bundle=$AAB                         # optional: brew install bundletool
  bundletool build-apks --bundle=$AAB --output=/tmp/dayfuna.apks --mode=universal   # then install on a device
  Merged manifest: android/app/build/intermediates/merged_manifests/release/ (usesCleartextTraffic must be false)
Upload: Play Console > Testing > Internal testing > Create new release > upload the .aab
MSG
