#!/usr/bin/env bash
# One shared test device: iPhone 17 Pro Max (simulator "dayfuna-test").
# Several people/agents may share it, so take the lock, test, then release:
#
#   scripts/dev/sim.sh acquire <metro-port>   # waits for the lock, boots/installs/launches pointing at your Metro, prints UDID
#   ...screenshots / deep links on that UDID...
#   scripts/dev/sim.sh release                # always release when you are done with the device
#
# Needs a built app at ios/build/dd (see MOBILE.md "Running").
set -euo pipefail
LOCK=/tmp/dayfuna-sim.lock
SIMNAME="dayfuna-test"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
APP="$ROOT/ios/build/dd/Build/Products/Debug-iphonesimulator/Dayfuna.app"
# Bundle id comes from the built app, so it never drifts from the Xcode project.
BUNDLE_ID="$(/usr/libexec/PlistBuddy -c "Print :CFBundleIdentifier" "$APP/Info.plist" 2>/dev/null || echo com.dayfuna.dayfuna)"

find_udid() { xcrun simctl list devices | grep -F "$SIMNAME (" | head -1 | grep -oE '[0-9A-F-]{36}' || true; }

case "${1:-}" in
  release) rmdir "$LOCK" 2>/dev/null || true; echo released; exit 0 ;;
  acquire) PORT="${2:?metro port}" ;;
  *) echo "usage: sim.sh acquire <port> | release" >&2; exit 2 ;;
esac

[ -d "$APP" ] || { echo "Missing $APP - build first" >&2; exit 1; }
# A lock older than 20 minutes is treated as abandoned.
if [ -d "$LOCK" ] && [ -n "$(find "$LOCK" -maxdepth 0 -mmin +20 2>/dev/null)" ]; then rmdir "$LOCK"; fi
until mkdir "$LOCK" 2>/dev/null; do sleep 5; done

UDID="$(find_udid)"
if [ -z "$UDID" ]; then
  TYPEID="com.apple.CoreSimulator.SimDeviceType.iPhone-17-Pro-Max"
  RUNTIME="$(xcrun simctl list runtimes | grep -oE 'com\.apple\.CoreSimulator\.SimRuntime\.iOS-[0-9-]+' | tail -1)"
  UDID="$(xcrun simctl create "$SIMNAME" "$TYPEID" "$RUNTIME")"
fi
xcrun simctl boot "$UDID" 2>/dev/null || true
xcrun simctl bootstatus "$UDID" -b >/dev/null
xcrun simctl install "$UDID" "$APP"
xcrun simctl spawn "$UDID" defaults write "$BUNDLE_ID" RCT_jsLocation "localhost:$PORT"
xcrun simctl terminate "$UDID" "$BUNDLE_ID" 2>/dev/null || true
xcrun simctl launch "$UDID" "$BUNDLE_ID" >/dev/null
echo "$UDID"
