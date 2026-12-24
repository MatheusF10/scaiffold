#!/bin/sh
# Checks what npm would publish. Run from the repository root:
#   sh .github/pipelines/verify-package.sh
# With RELEASE_TAG set, the tag must also match the package version.
set -eu

report=$(mktemp)
trap 'rm -f "$report"' EXIT

npm pack --dry-run --json > "$report"
node .github/pipelines/check-package.mjs "$report"
