#!/usr/bin/env bash
# Guided creation of the Google Play UPLOAD keystore, OUTSIDE the repo.
#
#   scripts/release/android-keystore.sh [path/to/keystore.jks]
#
# Default keystore: ~/.dayfuna/signing/dayfuna-upload.jks (alias dayfuna-upload).
# Passwords are generated here (random, 28 chars), shown ONCE on screen, saved
# only to ~/.dayfuna/signing/dayfuna-upload.env (chmod 600, outside the repo)
# and, after you confirm, to ~/.gradle/gradle.properties under the exact names
# android/app/build.gradle reads. Nothing is written inside the repository.
# Re-running never overwrites an existing keystore.
#
# Env: DAYFUNA_ASSUME_YES=1 skips the confirmations (CI/tests). KEYTOOL=<path>
# overrides the keytool lookup.
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

KEYSTORE="${1:-$KEYSTORE_DEFAULT}"
ALIAS="dayfuna-upload"
GRADLE_PROPS="$HOME/.gradle/gradle.properties"
MARK_BEGIN="# >>> dayfuna upload key (android-keystore.sh)"
MARK_END="# <<< dayfuna upload key"

yes_or_ask() { [[ "${DAYFUNA_ASSUME_YES:-0}" == "1" ]] && return 0; local r=""; printf '%s [y/N] ' "$1"; read -r r || true; [[ "$r" =~ ^[Yy] ]]; }

case "$KEYSTORE" in "$REPO_ROOT"/*) die "the keystore must live outside the repository ($REPO_ROOT)";; esac

KEYTOOL="${KEYTOOL:-$(find_keytool || true)}"
if [[ -z "$KEYTOOL" ]]; then
  cat >&2 <<MSG
No working keytool found. (macOS ships a /usr/bin/keytool stub that only
prompts you to install Java; it does not count.)

Do ONE of these, then re-run this script:
  1. Install Android Studio (https://developer.android.com/studio). It bundles a JDK:
       $ANDROID_STUDIO_JBR/bin/keytool
     This script finds it automatically.
  2. Or install a JDK 17+ (for example: brew install --cask temurin@17) and set JAVA_HOME.
  3. Or create the key in Android Studio: Build > Generate Signed App Bundle / APK >
     Android App Bundle > Create new... Put the file OUTSIDE the repo, then add the four
     DAYFUNA_UPLOAD_* properties to ~/.gradle/gradle.properties by hand (names in
     android/app/build.gradle). Note the SHA-256 shown under View Certificate / keytool -list.
MSG
  exit 1
fi
info "Using keytool: $KEYTOOL"

[[ -e "$KEYSTORE" ]] && die "$KEYSTORE already exists; refusing to overwrite. Use it (see $SIGNING_ENV) or pass another path."
[[ -e "$SIGNING_ENV" ]] && die "$SIGNING_ENV already holds a key's passwords; overwriting would lose them. Move it away deliberately first."
info "About to create the upload keystore:
  keystore: $KEYSTORE
  alias:    $ALIAS   (RSA 2048, valid 10000 days, PKCS12)
  secrets:  $SIGNING_ENV (chmod 600)"
yes_or_ask "Create it now?" || die "cancelled"

umask 077
mkdir -p "$SIGNING_DIR" "$(dirname "$KEYSTORE")"
chmod 700 "$SIGNING_DIR"
gen() { openssl rand -base64 64 | LC_ALL=C tr -dc 'A-Za-z0-9' | cut -c1-28; }
STORE_PASS="$(gen)"; KEY_PASS="$STORE_PASS"   # PKCS12 uses one password for store and key
[[ ${#STORE_PASS} -eq 28 ]] || die "could not generate a password"

printf 'Distinguished name for the certificate (public, shown in the key).\n'
printf 'Owner/organisation name (use your legal or trading name): '
read -r ORG || true
[[ -n "${ORG:-}" ]] || die "an owner name is required (it is embedded in the certificate)"
DN="CN=${ORG//[,=+<>#;\\\"]/ }, O=${ORG//[,=+<>#;\\\"]/ }, C=BD"

export DAYFUNA_STORE_PASS="$STORE_PASS" DAYFUNA_KEY_PASS="$KEY_PASS"
"$KEYTOOL" -genkeypair -storetype PKCS12 -keystore "$KEYSTORE" -alias "$ALIAS" \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "$DN" \
  -storepass:env DAYFUNA_STORE_PASS -keypass:env DAYFUNA_KEY_PASS >/dev/null
chmod 600 "$KEYSTORE"

umask 077
{
  printf '# Dayfuna Play upload key. Created %s. NEVER commit or share. Keep a backup in a password manager.\n' "$(date +%Y-%m-%d)"
  printf 'DAYFUNA_UPLOAD_STORE_FILE=%s\n' "$KEYSTORE"
  printf 'DAYFUNA_UPLOAD_STORE_PASSWORD=%s\n' "$STORE_PASS"
  printf 'DAYFUNA_UPLOAD_KEY_ALIAS=%s\n' "$ALIAS"
  printf 'DAYFUNA_UPLOAD_KEY_PASSWORD=%s\n' "$KEY_PASS"
} >"$SIGNING_ENV"
chmod 600 "$SIGNING_ENV"

FP="$("$KEYTOOL" -list -v -keystore "$KEYSTORE" -alias "$ALIAS" -storepass:env DAYFUNA_STORE_PASS 2>/dev/null | sed -n 's/^ *SHA256: *//p' | head -1)"

printf '\n%s================ ONE-TIME DISPLAY ================%s\n' "$C_BLD" "$C_OFF"
printf 'Keystore : %s\nAlias    : %s\nPassword : %s   (store and key)\n' "$KEYSTORE" "$ALIAS" "$STORE_PASS"
printf 'Saved to : %s (chmod 600)\n' "$SIGNING_ENV"
printf 'SHA-256  : %s\n' "${FP:-unavailable}"
printf '%s==================================================%s\n\n' "$C_BLD" "$C_OFF"
printf '%s%sBACK THIS UP NOW.%s Copy the keystore file AND the password into a password manager / encrypted\n' "$C_RED" "$C_BLD" "$C_OFF"
printf 'backup. Losing the upload key blocks updates until Google resets it (a support request that can take days).\n\n'
unset STORE_PASS KEY_PASS DAYFUNA_STORE_PASS DAYFUNA_KEY_PASS

if yes_or_ask "Add the four DAYFUNA_UPLOAD_* properties to $GRADLE_PROPS so Gradle can sign?"; then
  mkdir -p "$HOME/.gradle"; touch "$GRADLE_PROPS"; chmod 600 "$GRADLE_PROPS"
  tmp="$(mktemp)"
  # Drop any previous block of ours (idempotent), then append the current one.
  awk -v b="$MARK_BEGIN" -v e="$MARK_END" '$0==b{skip=1} !skip{print} $0==e{skip=0}' "$GRADLE_PROPS" >"$tmp"
  { cat "$tmp"; printf '%s\n' "$MARK_BEGIN"; grep -E '^DAYFUNA_UPLOAD_' "$SIGNING_ENV"; printf '%s\n' "$MARK_END"; } >"$GRADLE_PROPS"
  rm -f "$tmp"
  ok "Updated $GRADLE_PROPS"
else
  info "Skipped. Gradle also reads them from the environment: set -a; . $SIGNING_ENV; set +a"
fi

cat <<MSG

Next:
  - SHA-256 of the UPLOAD key: ${FP:-run: keytool -list -v -keystore "$KEYSTORE" -alias $ALIAS}
    (Play App Signing re-signs your app with Google's key; the assetlinks.json needs the
    APP SIGNING key's SHA-256 from Play Console > Test and release > App integrity, not this one.
    You may list both.)
  - Build:  scripts/release/android-bundle.sh
MSG
