#!/usr/bin/env bash
# Builds an App Store archive and .ipa.
#
#   DAYFUNA_IOS_TEAM_ID=ABCDE12345 scripts/release/ios-archive.sh
#
# Output: ios/build/archive/Dayfuna.xcarchive and ios/build/export/Dayfuna.ipa
# (ios/build is gitignored). Bump the build number first
# (scripts/release/bump-version.sh <ver> <build>) and run preflight.sh.
#
# Upload the .ipa with Apple's Transporter app (Mac App Store), or let
# xcodebuild upload it directly: DAYFUNA_IOS_UPLOAD=1 scripts/release/ios-archive.sh
# (uses ExportOptions destination "upload"; needs Xcode signed in to the account
# via Settings > Accounts).
#
# Signing is automatic: Xcode must be signed in to the Apple Developer account
# that owns the team, and the App ID com.dayfuna.dayfuna must exist (Xcode creates
# it with -allowProvisioningUpdates). Nothing secret is read or written here.
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
cd "$REPO_ROOT"

TEAM="${DAYFUNA_IOS_TEAM_ID:-27B3RZQ3N3}"  # default: the owner's Individual team ("Abu Nabi"); override with the env var
if [[ -z "$TEAM" || "$TEAM" == "TODO_TEAM_ID" ]]; then
  die "signing is not configured: set DAYFUNA_IOS_TEAM_ID to your 10-character Apple Developer Team ID
  (developer.apple.com > Account > Membership details). You need a paid Apple Developer Program membership;
  see PUBLISHING.md step 'Apple'."
fi
[[ "$TEAM" =~ ^[A-Z0-9]{10}$ ]] || die "DAYFUNA_IOS_TEAM_ID '$TEAM' does not look like a Team ID (10 letters/digits)"
command -v xcodebuild >/dev/null || die "xcodebuild not found (install Xcode)"
[[ -d ios/Pods ]] || die "ios/Pods missing: cd ios && bundle exec pod install"

ARCHIVE="ios/build/archive/Dayfuna.xcarchive"
EXPORT_DIR="ios/build/export"
OPTS="$(mktemp "${TMPDIR:-/tmp}/dayfuna-export.XXXXXX.plist")"
trap 'rm -f "$OPTS"' EXIT
sed -E "/<key>teamID<\/key>/{n;s#<string>[^<]*</string>#<string>$TEAM</string>#;}" ios/ExportOptions.plist >"$OPTS"
if [[ "${DAYFUNA_IOS_UPLOAD:-0}" == "1" ]]; then
  /usr/libexec/PlistBuddy -c "Set :destination upload" "$OPTS"
  info "Upload mode: the build goes to App Store Connect, no local .ipa is kept"
fi

info "Version $(read_pkg_version), iOS build $(read_ios_builds | head -1)"
rm -rf "$ARCHIVE" "$EXPORT_DIR"
info "Archiving (Release, generic iOS device) ..."
xcodebuild -workspace ios/Dayfuna.xcworkspace -scheme Dayfuna -configuration Release \
  -destination 'generic/platform=iOS' -archivePath "$ARCHIVE" \
  DEVELOPMENT_TEAM="$TEAM" -allowProvisioningUpdates archive \
  || die "archive failed. Common causes: no signing certificate/profile for team $TEAM, or Xcode not signed in (Xcode > Settings > Accounts)"

info "Exporting ..."
xcodebuild -exportArchive -archivePath "$ARCHIVE" -exportPath "$EXPORT_DIR" \
  -exportOptionsPlist "$OPTS" -allowProvisioningUpdates \
  || die "export failed (see the xcodebuild output above)"

if [[ "${DAYFUNA_IOS_UPLOAD:-0}" == "1" ]]; then
  ok "Uploaded to App Store Connect. It appears under TestFlight after processing."
else
  IPA="$(find "$EXPORT_DIR" -name '*.ipa' | head -1)"
  [[ -n "$IPA" ]] || die "no .ipa produced in $EXPORT_DIR"
  ok "IPA: $IPA ($(du -h "$IPA" | cut -f1))"
  info "Upload it with Transporter (drag the .ipa in), or re-run with DAYFUNA_IOS_UPLOAD=1."
fi
