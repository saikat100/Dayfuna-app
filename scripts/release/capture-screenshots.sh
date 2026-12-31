#!/usr/bin/env bash
# Captures REAL app screens from the iPhone 17 Pro Max simulator (dayfuna-test)
# into publish/assets/screenshots/raw (1320x2868; compose the marketing frames
# afterwards with `node scripts/brand/generate-screenshots.js`) and builds the Play
# phone set in store/screenshots/android-phone.
#
#   DAYFUNA_DEMO_PASSWORD=... scripts/release/capture-screenshots.sh
#
# Needs: the local DayfunaBackend running with the demo seed (localhost:8000),
# a Debug build at ios/build/dd (see scripts/dev/sim.sh), sharp
# (`npm i --no-save sharp`). Uses ONE simulator (dayfuna-test), Metro on 8087.
#
# How: it temporarily copies a dev-only driver into src/dev/ShotDriver.tsx and
# patches App.tsx (taps are impossible from simctl). The driver and the patch
# are removed on exit (also on Ctrl-C); the script then greps to prove it.
# The data is the LOCAL demo seed: re-capture against clean production data
# before submitting (see store/README.md).
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
cd "$REPO_ROOT"

: "${DAYFUNA_DEMO_PASSWORD:?Set DAYFUNA_DEMO_PASSWORD (the local seed password, see DayfunaBackend prisma/seed.demo.ts)}"
export DAYFUNA_DEMO_PASSWORD
PORT=8087
RAW="$(mktemp -d "${TMPDIR:-/tmp}/dayfuna-shots.XXXXXX")"
APP_BACKUP="$(mktemp "${TMPDIR:-/tmp}/dayfuna-App.XXXXXX")"
cp App.tsx "$APP_BACKUP"
METRO_PID=""; UDID=""; LOCKED=0

cleanup() {
  set +e
  [[ -n "$METRO_PID" ]] && { kill "$METRO_PID" 2>/dev/null; pkill -P "$METRO_PID" 2>/dev/null; }
  # Stop only the Metro started on our port (children of npx).
  for pid in $(lsof -ti tcp:$PORT 2>/dev/null); do kill "$pid" 2>/dev/null; done
  cp "$APP_BACKUP" App.tsx
  rm -f "$APP_BACKUP"
  rm -rf src/dev/ShotDriver.tsx
  rmdir src/dev 2>/dev/null
  if [[ -n "$UDID" ]]; then
    xcrun simctl status_bar "$UDID" clear 2>/dev/null
    xcrun simctl ui "$UDID" appearance light 2>/dev/null
    xcrun simctl shutdown "$UDID" 2>/dev/null
  fi
  [[ $LOCKED -eq 1 ]] && scripts/dev/sim.sh release >/dev/null
  rm -rf "$RAW"
  if grep -rn "ShotDriver\|shotNav" src App.tsx index.js >/dev/null 2>&1; then
    warn "driver leftovers found!"; grep -rn "ShotDriver\|shotNav" src App.tsx index.js
  else
    ok "cleanup verified: no ShotDriver/shotNav references remain (grep clean)"
  fi
}
trap cleanup EXIT

curl -fs -m 5 http://localhost:8000/api/v1/services/cities >/dev/null || die "local backend is not answering on localhost:8000"
lsof -ti tcp:$PORT >/dev/null 2>&1 && die "port $PORT is already in use"
node -e "require('sharp')" 2>/dev/null || die "sharp missing: npm i --no-save sharp"

# 1. install the temporary driver
mkdir -p src/dev
cp scripts/release/shot-driver.template.txt src/dev/ShotDriver.tsx
python3 - <<'PY'
import re
s = open('App.tsx').read()
s = s.replace("import './global.css';", "import './global.css';\nimport { ShotDriver, shotNav } from './src/dev/ShotDriver';", 1)
s = s.replace("<NavigationContainer ", "<NavigationContainer ref={shotNav} ", 1)
s = s.replace("<RootNavigator />", "<RootNavigator />\n        <ShotDriver />", 1)
open('App.tsx', 'w').write(s)
PY

# 2. Metro on 8087, then the single simulator
info "Starting Metro on $PORT ..."
(npx react-native start --port $PORT >"$RAW/metro.log" 2>&1 &) 
sleep 1
METRO_PID="$(lsof -ti tcp:$PORT 2>/dev/null | head -1 || true)"
for _ in $(seq 1 60); do curl -fs "http://localhost:$PORT/status" 2>/dev/null | grep -q running && break; sleep 2; done
curl -fs "http://localhost:$PORT/status" | grep -q running || die "Metro did not start (see $RAW/metro.log)"
LOCKED=1
if [[ "${IPAD:-0}" == 1 ]]; then
  # iPad 13-inch set (2064x2752). Uses an iPad Pro 13-inch simulator that already exists; it never creates one.
  UDID="$(xcrun simctl list devices | grep -F 'iPad Pro 13-inch (M5) (' | head -1 | grep -oE '[0-9A-F-]{36}' || true)"
  [[ -n "$UDID" ]] || die "no 'iPad Pro 13-inch (M5)' simulator exists; create one in Xcode first (this script will not)"
  APP="$REPO_ROOT/ios/build/dd/Build/Products/Debug-iphonesimulator/Dayfuna.app"
  BID="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP/Info.plist")"
  xcrun simctl boot "$UDID" 2>/dev/null || true
  xcrun simctl bootstatus "$UDID" -b >/dev/null
  xcrun simctl install "$UDID" "$APP"
  xcrun simctl spawn "$UDID" defaults write "$BID" RCT_jsLocation "localhost:$PORT"
  xcrun simctl terminate "$UDID" "$BID" 2>/dev/null || true
  xcrun simctl launch "$UDID" "$BID" >/dev/null
else
  UDID="$(scripts/dev/sim.sh acquire $PORT | tail -1)"
fi
info "Simulator: $UDID"
xcrun simctl ui "$UDID" appearance light
xcrun simctl status_bar "$UDID" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularMode active --cellularBars 4 --wifiBars 3

# 3. drive and capture
UDID="$UDID" OUT_DIR="$RAW/ios" node scripts/release/shot-session.js

# 4. finish: size check, optimise, build the Play set
if [[ "${IPAD:-0}" == 1 ]]; then
  mkdir -p publish/assets/screenshots/ipad-raw && cp "$RAW"/ios/*.png publish/assets/screenshots/ipad-raw/
  sips -g pixelWidth -g pixelHeight publish/assets/screenshots/ipad-raw/01-home.png | tail -2
  ok "iPad raw captures in publish/assets/screenshots/ipad-raw"; exit 0
fi
node scripts/release/shot-post.js "$RAW/ios"
ok "Raw captures in publish/assets/screenshots/raw; Play set in store/screenshots/android-phone. Next: node scripts/brand/generate-screenshots.js"
