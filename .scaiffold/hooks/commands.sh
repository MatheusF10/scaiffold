# Project build, lint and test commands, run on every commit with "sh -e": the
# first one that fails stops the rest and is reported as a warning.
node scripts/dev.mjs --check
npm run check
npm test
npm audit --audit-level=high
npm audit --prefix src/tool/runtime --audit-level=high
