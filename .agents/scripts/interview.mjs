// Drives the project setup interview. The questions and their order are in
// config/questions.json. Each one is pending while a "_Pending: <id>_" marker exists,
// so the documents themselves record the progress: there is no answers file.
//
//   node .agents/scripts/interview.mjs next                 the next pending question
//   node .agents/scripts/interview.mjs answer <id> "<text>"  write an approved answer
//   node .agents/scripts/interview.mjs skip <id>            the user does not know yet
//   node .agents/scripts/interview.mjs verify               check the result
//
// For long answers, omit <text> and send it on standard input.

import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { config, read, ROOT } from './lib/files.mjs';

process.chdir(ROOT);

// The only files that can hold a marker.
const FILES = [
  'AGENTS.md',
  '.agents/context/ARCHITECTURE.md',
  '.agents/context/RULES.md',
  '.agents/hooks/pre-commit',
];
const UNKNOWN = '_Not defined yet._';

const marker = (id) => `_Pending: ${id}_`;
const fileOf = (id) => FILES.find((file) => read(file).includes(marker(id)));
const questions = config('questions');
const pending = () => questions.filter(({ id }) => fileOf(id));

function fail(message) {
  console.error(message);
  process.exit(1);
}

// Replaces the marker of a pending question with the text.
function write(id, text) {
  const file = fileOf(id);
  if (!file) fail(`"${id}" is not pending`);
  // In the hook the marker is a comment: the commands replace the whole line.
  const isHook = file.endsWith('pre-commit');
  if (isHook && text === UNKNOWN) text = `# ${UNKNOWN}`;
  // Headings and tables would break the structure of the documents.
  if (!isHook && /^\s*(#|\|)/m.test(text)) fail('use plain text or lists, without headings or tables');
  const target = isHook ? `# ${marker(id)}` : marker(id);
  writeFileSync(file, read(file).replace(target, () => text));
  console.log(`${id} written to ${file}`);
}

const [command, id, ...rest] = process.argv.slice(2);

if (command === 'next') {
  const [question, ...others] = pending();
  console.log(question
    ? `id: ${question.id}\nquestion: ${question.question}\nremaining after this one: ${others.length}`
    : 'done: no pending questions');
} else if (command === 'answer') {
  const text = (rest.length ? rest.join(' ') : readFileSync(0, 'utf8')).trim();
  if (!text) fail('the answer is empty');
  write(id, text);
} else if (command === 'skip') {
  write(id, UNKNOWN);
} else if (command === 'verify') {
  if (pending().length) fail(`pending: ${pending().map((question) => question.id).join(', ')}`);
  const unknown = FILES.filter((file) => read(file).includes(UNKNOWN));
  if (unknown.length) console.log(`still not defined in: ${unknown.join(', ')}`);
  // Runs the real commit checks, including the project commands.
  const { status } = spawnSync('git', ['hook', 'run', 'pre-commit'], { stdio: 'inherit' });
  if (status !== 0) fail('setup not verified: fix the error above and run verify again');
  console.log('setup verified');
} else {
  fail('usage: node .agents/scripts/interview.mjs next | answer <id> "<text>" | skip <id> | verify');
}
