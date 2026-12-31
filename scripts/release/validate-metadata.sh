#!/usr/bin/env bash
# Checks publish/text/*.txt (iOS, App Store Connect) and store/metadata/android/** (Play)
# against the store limits.
# Exit 1 on a limit/rule violation. TODO(owner) markers are reported as
# warnings (exit 0) unless --strict is given (use --strict right before submitting).
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
STRICT=0; [[ "${1:-}" == "--strict" ]] && STRICT=1
command -v python3 >/dev/null || die "python3 is required"
REPO_ROOT="$REPO_ROOT" STRICT="$STRICT" python3 - <<'PY'
import os, sys, re
repo = os.environ["REPO_ROOT"]
root = os.path.join(repo, "store/metadata")
ios = os.path.join(repo, "publish/text")
strict = os.environ["STRICT"] == "1"
# (relative path, max chars, kind)
rules = [
    ("IOS/name.txt", 30, "text"), ("IOS/subtitle.txt", 30, "text"),
    ("IOS/promotional_text.txt", 170, "text"), ("IOS/description.txt", 4000, "text"),
    ("IOS/keywords.txt", 100, "keywords"), ("IOS/release_notes.txt", 4000, "text"),
    ("IOS/review_notes.txt", 4000, "text"), ("IOS/support_url.txt", 2000, "url"),
    ("IOS/marketing_url.txt", 2000, "url"), ("IOS/privacy_url.txt", 2000, "url"),
    ("android/en-US/title.txt", 30, "text"), ("android/en-US/short_description.txt", 80, "text"),
    ("android/en-US/full_description.txt", 4000, "text"), ("android/en-US/whatsnew.txt", 500, "text"),
]
bad = todo = 0
for rel, limit, kind in rules:
    p = os.path.join(ios, rel[4:]) if rel.startswith("IOS/") else os.path.join(root, rel)
    if not os.path.isfile(p):
        print(f"FAIL  {rel}: missing"); bad += 1; continue
    s = open(p, encoding="utf-8").read().rstrip("\n")
    n = len(s)
    msgs = []
    if n == 0: msgs.append("empty")
    if n > limit: msgs.append(f"{n} chars > limit {limit}")
    if kind == "keywords" and (", " in s or s != s.strip()): msgs.append("no spaces after commas")
    if kind == "url" and not re.fullmatch(r"https://\S+", s): msgs.append("must be an https URL")
    if re.search(r"globeadmit|study.?abroad", s, re.I): msgs.append("GlobeAdmit/study-abroad wording")
    if re.search(r"Demo@12345|example\.com", s): msgs.append("contains local demo credentials/emails")
    has_todo = "TODO" in s
    status = "FAIL" if msgs else ("TODO" if has_todo else "ok  ")
    if msgs: bad += 1
    if has_todo: todo += 1
    print(f"{status}  {rel.replace('IOS/', 'publish/text/')}: {n}/{limit}" + (" - " + "; ".join(msgs) if msgs else "") + (" (contains TODO(owner))" if has_todo else ""))
if os.path.isfile(os.path.join(ios, "copyright.txt")) and "TODO" in open(os.path.join(ios, "copyright.txt")).read():
    todo += 1; print("TODO  publish/text/copyright.txt (contains TODO(owner))")
print(f"\n{bad} violation(s), {todo} file(s) with owner TODOs")
sys.exit(1 if bad or (strict and todo) else 0)
PY
