#!/bin/sh
# Everything a change must pass, on GitHub or by hand. Run from the repository root:
#   sh .github/pipelines/validate.sh
set -eu

npm ci
npm run check
npm test
npm ci --prefix .scaiffold

npm audit --audit-level=high
npm audit --prefix .scaiffold --audit-level=high

# Strict: in this repository a warning is a failure.
sh .scaiffold/hooks/pre-commit --strict

# node --check takes one file at a time.
for file in bin/*.mjs .github/pipelines/*.mjs $(find .scaiffold/scripts -type f -name '*.mjs'); do
  node --check "$file"
done

sh .github/pipelines/verify-package.sh
