// Keeps documentation and structure in sync, and secrets out of the repository.
//
// Run by .scaiffold/hooks/pre-commit on every commit, or by hand:
//   node .scaiffold/scripts/check.mjs
// Prints nothing and exits with 0 when everything is in sync. Otherwise prints
// one "error:" line per problem, saying how to fix it, and exits with 1, which
// rejects the commit.
//
// To add a rule, without editing this file: create a .mjs file in lib/checks/
// that exports by default a list of functions. Each one returns a list of error
// messages, empty when there is nothing wrong.

import { readdirSync } from 'node:fs';
import { ROOT } from './lib/files.mjs';

const CHECKS_FOLDER = new URL('./lib/checks/', import.meta.url);

// Returns the rules of every file in lib/checks/, in file name order so that the
// output is stable.
async function loadRules() {
  const fileNames = readdirSync(CHECKS_FOLDER)
    .filter((name) => name.endsWith('.mjs'))
    .sort();

  const modules = await Promise.all(fileNames.map((name) => import(new URL(name, CHECKS_FOLDER))));

  return modules.flatMap((module) => module.default);
}

process.chdir(ROOT);

const rules = await loadRules();

// Every rule runs, so that all problems are reported at once.
const errors = rules.flatMap((rule) => rule());

for (const error of errors) console.error(`error: ${error}`);
if (errors.length) console.error('Fix the errors above, then run: node .scaiffold/scripts/check.mjs');

process.exitCode = errors.length ? 1 : 0;
