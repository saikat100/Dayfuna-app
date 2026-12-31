#!/usr/bin/env bash
# Proves every file in publish/text/ is inside App Store Connect's limits (name 30, subtitle 30,
# promotional text 170, keywords 100, description 4000, what's new 4000, review notes 4000).
# Runs the shared validator, so there is one set of rules. Add --strict before submitting:
# it then also fails while any TODO(owner) is left in publish/text/.
exec "$(cd "$(dirname "$0")/.." && pwd)/scripts/release/validate-metadata.sh" "$@"
