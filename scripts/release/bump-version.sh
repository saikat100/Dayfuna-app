#!/usr/bin/env bash
# Sets the release version in every place that must agree. Idempotent.
#
#   scripts/release/bump-version.sh <semver> [build]
#
#   semver  X.Y.Z (user-facing version, both platforms)
#   build   integer: iOS CURRENT_PROJECT_VERSION, Android versionCode and
#           APP_BUILD. Omitted: keeps the current build number.
#           Every store upload needs a build number higher than the last one
#           uploaded for that platform.
#
# Updates: package.json, package-lock.json (root entries), ios project.pbxproj
# (MARKETING_VERSION + CURRENT_PROJECT_VERSION, Debug and Release),
# android/app/build.gradle (versionName, versionCode), src/config/env.ts.
# DAYFUNA_ROOT=<dir> operates on another checkout (used to test on a copy).
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

[[ $# -ge 1 && $# -le 2 ]] || die "usage: bump-version.sh <semver X.Y.Z> [build]"
VERSION="$1"
valid_semver "$VERSION" || die "'$VERSION' is not X.Y.Z"
BUILD="${2:-$(read_android_code)}"
[[ "$BUILD" =~ ^[0-9]+$ && "$BUILD" -ge 1 ]] || die "build '$BUILD' must be a positive integer"
for f in "$PKG_JSON" "$PBXPROJ" "$GRADLE_APP" "$ENV_TS"; do [[ -f "$f" ]] || die "missing $f"; done

# sed -i differs between BSD and GNU; use a temp file.
edit() { local f="$1"; shift; local t; t="$(mktemp)"; sed -E "$@" "$f" >"$t" && cat "$t" >"$f"; rm -f "$t"; }

# package.json and the lockfile need 'first match only', so python does those two.
python3 - "$VERSION" "$PKG_JSON" "$REPO_ROOT/package-lock.json" <<'PY'
import re, sys
v, pkg, lock = sys.argv[1:4]
s = open(pkg).read()
s2 = re.sub(r'^(  "version": )"[^"]*"', r'\1"%s"' % v, s, count=1, flags=re.M)
open(pkg, "w").write(s2)
try:
    l = open(lock).read()
except FileNotFoundError:
    sys.exit(0)
# top-level version, then the root package entry ("packages": { "": { ... "version" })
l = re.sub(r'^(  "version": )"[^"]*"', r'\1"%s"' % v, l, count=1, flags=re.M)
l = re.sub(r'("packages": \{\s*"": \{\s*"name": "[^"]*",\s*"version": )"[^"]*"', r'\1"%s"' % v, l, count=1)
open(lock, "w").write(l)
PY
edit "$PBXPROJ" "s/(MARKETING_VERSION = )[^;]+;/\1$VERSION;/; s/(CURRENT_PROJECT_VERSION = )[^;]+;/\1$BUILD;/"
edit "$GRADLE_APP" "s/^( *versionName )\"[^\"]*\"/\1\"$VERSION\"/; s/^( *versionCode )[0-9]+/\1$BUILD/"
edit "$ENV_TS" "s/^(export const APP_VERSION = )'[^']*';/\1'$VERSION';/; s/^(export const APP_BUILD = )'[^']*';/\1'$BUILD';/"

# Verify.
fail=0
chk() { [[ "$2" == "$3" ]] || { warn "MISMATCH $1: got '$2', want '$3'"; fail=1; }; }
chk package.json "$(read_pkg_version)" "$VERSION"
while read -r v; do chk "iOS MARKETING_VERSION" "$v" "$VERSION"; done < <(read_ios_versions)
while read -r b; do chk "iOS CURRENT_PROJECT_VERSION" "$b" "$BUILD"; done < <(read_ios_builds)
chk "Android versionName" "$(read_android_name)" "$VERSION"
chk "Android versionCode" "$(read_android_code)" "$BUILD"
chk "env.ts APP_VERSION" "$(read_env_version)" "$VERSION"
chk "env.ts APP_BUILD" "$(read_env_build)" "$BUILD"
[[ $fail -eq 0 ]] || die "version locations disagree after the bump"
ok "Version is now $VERSION (build $BUILD) in package.json, package-lock.json, Xcode, build.gradle and env.ts"
