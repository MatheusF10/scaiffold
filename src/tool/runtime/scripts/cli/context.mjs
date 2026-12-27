// The way to change the project knowledge. It writes .scaiffold/project.json and
// renders the block of AGENTS.md.
//
//   node .scaiffold/scripts/cli/context.mjs next [--after <field>]   the next pending question
//   node .scaiffold/scripts/cli/context.mjs set <field> [text]       set a text; no text means "nothing to say"
//   node .scaiffold/scripts/cli/context.mjs add <field> <text>       add an entry to a list
//   node .scaiffold/scripts/cli/context.mjs remove <field> <number>  remove an entry, counted from 1
//   node .scaiffold/scripts/cli/context.mjs render                   write the block again
//   node .scaiffold/scripts/cli/context.mjs verify                   check the result of the setup
//
// Give "-" as the text to read it from standard input, so that the shell does
// not expand quotes or "$" in it.

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fieldOf, loadProject, pendingFields, render, save } from '../lib/context.mjs';
import { ROOT } from '../lib/root.mjs';

const USAGE = 'usage: node .scaiffold/scripts/cli/context.mjs next | set | add | remove | render | verify';

// Returns the text of the arguments, or of standard input for "-".
function textFrom(words) {
  const input = words.length === 1 && words[0] === '-' ? readFileSync(0, 'utf8') : words.join(' ');

  return input.trim();
}

// Command "next": shows the question to ask now. "--after" passes over the
// questions up to one the user wants to leave for later.
function showNext([flag, after]) {
  const pending = pendingFields();
  const from = flag === '--after' ? pending.findIndex(({ id }) => id === after) + 1 : 0;
  const [question, ...others] = pending.slice(from);

  if (!question) {
    console.log('done: no pending questions');
    return;
  }

  console.log(`id: ${question.id}\nquestion: ${question.question}\nremaining after this one: ${others.length}`);
}

// Command "set": a text field takes a value; a list is only emptied this way.
function setField(id, words) {
  const { list } = fieldOf(id);
  const text = textFrom(words);
  if (list && text) throw new Error(`${id} is a list: use "add ${id}"`);

  save({ ...loadProject(), [id]: list ? [] : text });
}

// Command "add": appends one entry to a list.
function addEntry(id, words) {
  if (!fieldOf(id).list) throw new Error(`${id} is not a list: use "set ${id}"`);

  const text = textFrom(words);
  if (!text) throw new Error('the entry is empty');

  const project = loadProject();
  const entries = project[id] ?? [];
  if (entries.includes(text)) throw new Error(`${id} already has this entry`);

  save({ ...project, [id]: [...entries, text] });
}

// Command "remove": takes one entry out of a list.
function removeEntry(id, [number]) {
  const project = loadProject();
  const entries = fieldOf(id).list ? (project[id] ?? []) : [];
  const index = Number(number) - 1;
  if (!entries[index]) throw new Error(`${id} has no entry ${number}`);

  save({ ...project, [id]: entries.toSpliced(index, 1) });
}

// Command "verify": nothing may be pending, and the commit checks say whether
// anything is wrong. Strict, because a commit would go through with warnings.
function verifySetup() {
  const pending = pendingFields();
  if (pending.length) throw new Error(`pending: ${pending.map(({ id }) => id).join(', ')}`);

  const args = ['.scaiffold/scripts/commit/pre-commit.mjs', '--strict'];
  const { status } = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (status !== 0) throw new Error('setup finished with warnings: fix what is reported above and run verify again');

  console.log('setup verified');
}

const COMMANDS = {
  next: (args) => showNext(args),
  set: ([id, ...words]) => setField(id, words),
  add: ([id, ...words]) => addEntry(id, words),
  remove: ([id, ...words]) => removeEntry(id, words),
  render: () => render(),
  verify: () => verifySetup(),
};

const [command, ...args] = process.argv.slice(2);

process.chdir(ROOT);

try {
  if (!Object.hasOwn(COMMANDS, command)) throw new Error(USAGE);

  COMMANDS[command](args);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
