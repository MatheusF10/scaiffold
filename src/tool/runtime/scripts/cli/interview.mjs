// Drives the project setup interview. The questions and their order are in
// config/questions.json. Each one is pending while a "_Pending: <id>_" marker exists,
// so the documents themselves record the progress: there is no answers file.
//
//   node .scaiffold/scripts/cli/interview.mjs next                 the next pending question
//   node .scaiffold/scripts/cli/interview.mjs answer <id> "<text>"  write an approved answer
//   node .scaiffold/scripts/cli/interview.mjs skip <id>            the user does not know yet
//   node .scaiffold/scripts/cli/interview.mjs verify               check the result
//
// For long answers, omit <text> and send it on standard input.

import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { read } from '../lib/files.mjs';
import { FILES, fileWithMarker, markerOf, pendingQuestions } from '../lib/interview.mjs';
import { ROOT } from '../lib/root.mjs';

// Written in place of an answer the user does not have yet.
const UNKNOWN = '_Not defined yet._';

const USAGE = 'usage: node .scaiffold/scripts/cli/interview.mjs next | answer <id> "<text>" | skip <id> | verify';

// Prints the message and stops with an error.
function fail(message) {
  console.error(message);
  process.exit(1);
}

// Replaces the marker of a pending question with the text.
function writeAnswer(id, text) {
  const file = fileWithMarker(id);
  if (!file) fail(`"${id}" is not pending`);

  // In the hook the marker is a comment: the commands replace the whole line.
  const isHook = file.endsWith('hooks/commands.sh');
  const target = isHook ? `# ${markerOf(id)}` : markerOf(id);
  const answer = isHook && text === UNKNOWN ? `# ${UNKNOWN}` : text;

  // Headings and tables would break the structure of the documents.
  if (!isHook && /^\s*(#|\|)/m.test(answer)) fail('use plain text or lists, without headings or tables');

  // A function as replacement keeps "$" in the answer from being interpreted.
  const content = read(file).replace(target, () => answer);
  writeFileSync(file, content);

  console.log(`${id} written to ${file}`);
}

// Command "next": shows the question to ask now.
function showNext() {
  const [question, ...others] = pendingQuestions();

  if (!question) {
    console.log('done: no pending questions');
    return;
  }

  console.log(`id: ${question.id}\nquestion: ${question.question}\nremaining after this one: ${others.length}`);
}

// Command "answer": takes the text from the arguments or from standard input.
function answerQuestion(id, words) {
  const input = words.length ? words.join(' ') : readFileSync(0, 'utf8');
  const text = input.trim();
  if (!text) fail('the answer is empty');

  writeAnswer(id, text);
}

// Command "verify": nothing may be pending, and the commit checks say whether
// anything is wrong.
function verifySetup() {
  const pending = pendingQuestions();
  if (pending.length) fail(`pending: ${pending.map(({ id }) => id).join(', ')}`);

  const undefinedFiles = FILES.filter((file) => read(file).includes(UNKNOWN));
  if (undefinedFiles.length) console.log(`still not defined in: ${undefinedFiles.join(', ')}`);

  // Runs the real commit checks, including the project commands. Strict, because
  // a commit would go through with warnings.
  const args = ['.scaiffold/scripts/commit/pre-commit.mjs', '--strict'];
  const { status } = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (status !== 0) fail('setup finished with warnings: fix what is reported above and run verify again');

  console.log('setup verified');
}

const [command, id, ...words] = process.argv.slice(2);

process.chdir(ROOT);

switch (command) {
  case 'next':
    showNext();
    break;
  case 'answer':
    answerQuestion(id, words);
    break;
  case 'skip':
    writeAnswer(id, UNKNOWN);
    break;
  case 'verify':
    verifySetup();
    break;
  default:
    fail(USAGE);
}
