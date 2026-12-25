// Enforces the preconditions of the workflow, so that they do not depend on the
// agent remembering them:
//
//   node .scaiffold/scripts/cli/gate.mjs build <change>    may the change be implemented?
//   node .scaiffold/scripts/cli/gate.mjs finish <change>   may the change be archived?
//   node .scaiffold/scripts/cli/gate.mjs archive <change>  checks as "finish", then archives
//
// Each gate also checks the structure of the files of the change. "finish" and
// "archive" require the scenarios to be named in the code, and "archive" the
// documents of the components.
//
// Prints one "error:" line per unmet condition and exits with 1. The human
// reviews are not checked here: no script can tell that someone reviewed.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { artifactErrors, componentDocErrors, scenarioErrors } from '../lib/artifacts.mjs';
import { read } from '../lib/files.mjs';
import { pendingQuestions } from '../lib/interview.mjs';
import { ROOT } from '../lib/root.mjs';

const USAGE = 'usage: node .scaiffold/scripts/cli/gate.mjs build|finish|archive <change>';

// Change names are kebab-case. Anything else could point outside changes/.
const CHANGE_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Task list items, as written in tasks.md.
const ANY_TASK = /^\s*[-*] \[[ xX]\]/m;
const OPEN_TASK = /^\s*[-*] \[ \]/gm;

// Files every change needs before it is built. design.md is optional.
const REQUIRED_FILES = ['proposal.md', 'tasks.md'];

// Runs the OpenSpec CLI, showing its output.
function openspec(...args) {
  return spawnSync(process.execPath, ['.scaiffold/scripts/cli/openspec.mjs', ...args], { stdio: 'inherit' }).status;
}

// The setup interview is over.
function setupErrors() {
  const pending = pendingQuestions();

  return pending.length ? ['setup is not finished: run /scaiffold-setup'] : [];
}

// The change has its files and at least one task.
function fileErrors(folder) {
  const missing = REQUIRED_FILES.filter((file) => !existsSync(`${folder}/${file}`));
  if (missing.length) return missing.map((file) => `${folder}/${file} is missing: write it with /scaiffold-design`);

  return ANY_TASK.test(read(`${folder}/tasks.md`))
    ? []
    : [`${folder}/tasks.md has no tasks: add them as "- [ ] 1.1 description"`];
}

// Every task is checked.
function openTaskErrors(folder) {
  const tasks = `${folder}/tasks.md`;
  const open = existsSync(tasks) ? (read(tasks).match(OPEN_TASK) ?? []) : [];

  return open.length ? [`${tasks} has ${open.length} unchecked task(s): finish them with /scaiffold-build`] : [];
}

// OpenSpec accepts the change. Its own output explains what is wrong.
function validationErrors(change) {
  const status = openspec('validate', change, '--strict', '--no-interactive');

  return status === 0 ? [] : [`${change} is not valid: fix what OpenSpec reports above`];
}

// Returns what keeps the change from passing a gate.
function errorsFor(gate, change) {
  const folder = `openspec/changes/${change}`;
  if (!existsSync(folder))
    return [`${folder} does not exist: list the changes with node .scaiffold/scripts/cli/openspec.mjs list`];

  // The other checks read these files, so they must exist first.
  const missing = fileErrors(folder);
  if (missing.length) return missing;

  const common = [...validationErrors(change), ...artifactErrors(folder)];
  if (gate === 'build') return [...setupErrors(), ...common];

  const finished = [...common, ...openTaskErrors(folder), ...scenarioErrors(folder)];

  return gate === 'finish' ? finished : [...finished, ...componentDocErrors(folder)];
}

const [gate, change] = process.argv.slice(2);

if (!['build', 'finish', 'archive'].includes(gate) || !CHANGE_NAME.test(change ?? '')) {
  console.error(USAGE);
  process.exit(1);
}

process.chdir(ROOT);

const errors = errorsFor(gate, change);

if (errors.length) {
  for (const error of errors) console.error(`error: ${error}`);
  console.error(`Fix the errors above, then run: node .scaiffold/scripts/cli/gate.mjs ${gate} ${change}`);
  process.exit(1);
}

if (gate === 'archive') process.exit(openspec('archive', change, '-y') ?? 1);

console.log(`${change} may ${gate === 'build' ? 'be implemented' : 'be archived'}`);
