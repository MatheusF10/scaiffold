// Keeps documentation and structure in sync, and secrets out of the repository.
//
// Run by hand:
//   node .scaiffold/scripts/cli/check.mjs
// Prints nothing and exits with 0 when everything is in sync. Otherwise prints
// one "error:" line per problem, saying how to fix it, and exits with 1. On
// commit the same rules run through commit/pre-commit.mjs, where most of them only warn.
//
// To add a rule, without editing this file: create a .mjs file in commit/rules/
// that exports by default a list of functions. Each one returns a list of error
// messages, empty when there is nothing wrong.

import { loadRules } from '../commit/load-rules.mjs';
import { ROOT } from '../lib/files.mjs';

process.chdir(ROOT);

const rules = (await loadRules()).flatMap(({ blocking, warnings }) => [...blocking, ...warnings]);

// Every rule runs, so that all problems are reported at once.
const errors = rules.flatMap((rule) => rule());

for (const error of errors) console.error(`error: ${error}`);
if (errors.length) console.error('Fix the errors above, then run: node .scaiffold/scripts/cli/check.mjs');

process.exitCode = errors.length ? 1 : 0;
