// Keeps documentation and structure in sync.
//
// Run by .agents/hooks/pre-commit on every commit, or by hand:
//   node .agents/scripts/check.mjs
// Prints nothing and exits with 0 when everything is in sync. Otherwise prints
// one "error:" line per problem and exits with 1, which rejects the commit.
//
// To add a rule: in a file of lib/checks/, write a function that returns a list
// of error messages (empty when there is nothing wrong) and export it with the
// others. A new file there must also be imported here.

import contextRules from './lib/checks/context.mjs';
import toolRules from './lib/checks/tools.mjs';
import { ROOT } from './lib/files.mjs';

process.chdir(ROOT);

// Run every rule, report all problems at once and set the exit code.
const errors = [...contextRules, ...toolRules].flatMap((rule) => rule());

for (const error of errors) console.error(`error: ${error}`);
process.exitCode = errors.length ? 1 : 0;
