#!/usr/bin/env bash
# Shared helpers for scripts/release/*.sh (sourced, not executed).
# shellcheck shell=bash

REPO_ROOT="${DAYFUNA_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
export REPO_ROOT

if [[ -t 1 ]]; then
  C_RED=$'\033[31m'; C_GRN=$'\033[32m'; C_YEL=$'\033[33m'; C_DIM=$'\033[2m'; C_BLD=$'\033[1m'; C_OFF=$'\033[0m'
else
  C_RED=""; C_GRN=""; C_YEL=""; C_DIM=""; C_BLD=""; C_OFF=""
fi

info() { printf '%s\n' "$*"; }
ok()   { printf '%s%s%s\n' "$C_GRN" "$*" "$C_OFF"; }
warn() { printf '%s%s%s\n' "$C_YEL" "$*" "$C_OFF" >&2; }
die()  { printf '%sERROR: %s%s\n' "$C_RED" "$*" "$C_OFF" >&2; exit 1; }

PBXPROJ="$REPO_ROOT/ios/Dayfuna.xcodeproj/project.pbxproj"
GRADLE_APP="$REPO_ROOT/android/app/build.gradle"
ENV_TS="$REPO_ROOT/src/config/env.ts"
PKG_JSON="$REPO_ROOT/package.json"

# Version readers. Each prints the value(s), one per line.
read_pkg_version()     { sed -n 's/^  "version": "\([^"]*\)".*/\1/p' "$PKG_JSON" | head -1; }
read_ios_versions()    { sed -n 's/.*MARKETING_VERSION = \([^;]*\);.*/\1/p' "$PBXPROJ"; }
read_ios_builds()      { sed -n 's/.*CURRENT_PROJECT_VERSION = \([^;]*\);.*/\1/p' "$PBXPROJ"; }
read_android_name()    { sed -n 's/^ *versionName "\([^"]*\)".*/\1/p' "$GRADLE_APP" | head -1; }
read_android_code()    { sed -n 's/^ *versionCode \([0-9]*\).*/\1/p' "$GRADLE_APP" | head -1; }
read_env_version()     { sed -n "s/^export const APP_VERSION = '\([^']*\)';.*/\1/p" "$ENV_TS"; }
read_env_build()       { sed -n "s/^export const APP_BUILD = '\([^']*\)';.*/\1/p" "$ENV_TS"; }

valid_semver() { [[ "$1" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; }

# Android Studio's bundled JBR, if installed.
ANDROID_STUDIO_JBR="/Applications/Android Studio.app/Contents/jbr/Contents/Home"

# find_keytool: prints a path to a REAL keytool (the /usr/bin stub on macOS
# without a JDK does not count), or returns 1.
find_keytool() {
  local c
  for c in "${JAVA_HOME:+$JAVA_HOME/bin/keytool}" "$ANDROID_STUDIO_JBR/bin/keytool" "$(command -v keytool 2>/dev/null || true)"; do
    [[ -n "$c" && -x "$c" ]] || continue
    if "$c" -help >/dev/null 2>&1; then printf '%s\n' "$c"; return 0; fi
  done
  return 1
}

# find_java_home: prints a JAVA_HOME that works, or returns 1.
find_java_home() {
  if [[ -n "${JAVA_HOME:-}" && -x "$JAVA_HOME/bin/java" ]]; then printf '%s\n' "$JAVA_HOME"; return 0; fi
  if [[ -x "$ANDROID_STUDIO_JBR/bin/java" ]]; then printf '%s\n' "$ANDROID_STUDIO_JBR"; return 0; fi
  if /usr/libexec/java_home >/dev/null 2>&1; then /usr/libexec/java_home; return 0; fi
  return 1
}

find_android_sdk() {
  local c
  for c in "${ANDROID_HOME:-}" "${ANDROID_SDK_ROOT:-}" "$HOME/Library/Android/sdk"; do
    [[ -n "$c" && -d "$c/platforms" ]] && { printf '%s\n' "$c"; return 0; }
  done
  return 1
}

# read_gradle_prop NAME: value from ~/.gradle/gradle.properties (no env fallback).
read_gradle_prop() {
  local f="$HOME/.gradle/gradle.properties"
  [[ -f "$f" ]] || return 1
  local line; line="$(grep -E "^$1=" "$f" | tail -1)" || return 1
  printf '%s' "${line#*=}"
}

# Default location of the upload key material (outside the repo).
SIGNING_DIR="${DAYFUNA_SIGNING_DIR:-$HOME/.dayfuna/signing}"
KEYSTORE_DEFAULT="$SIGNING_DIR/dayfuna-upload.jks"
SIGNING_ENV="$SIGNING_DIR/dayfuna-upload.env"
