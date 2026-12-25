// Tests for gate.mjs: what keeps a change from being built or archived.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { createRepository } from '../commit/repository.test-helper.mjs';

const CHANGE = 'add-login';
const FOLDER = `openspec/changes/${CHANGE}`;
const COMPONENT_DOC = '.scaiffold/context/architecture/session-store.md';

// The name of the scenario in the fixture change, and the line that proves it.
const SCENARIO = 'Login succeeds';
const PROOF = `// Scenario: ${SCENARIO}\n`;

// Never write the name in full after "Scenario:" in this file: the fixture holds
// a copy of it, and the gate would take that as the proof.
const UNPROVEN = new RegExp(`no test names "Scenario: ${SCENARIO}"`);

// A change that passes "build": each test breaks or completes one part of it.
const ARTIFACTS = {
  'proposal.md': '## Components\n\n- `session-store` (added): keeps sessions\n\n## Out of Scope\n\n- Logout.\n',
  'design.md': [
    '## Components',
    '### session-store',
    '- Responsibility: keep sessions',
    '- Interface: get and set',
    '- Dependencies: none',
    '## Security Impact',
    'None.',
  ].join('\n\n'),
  'tasks.md': '## 1. session-store\n\n- [ ] 1.1 Write it\n',
  'specs/login/spec.md': `## ADDED Requirements\n\n#### Scenario: ${SCENARIO}\n`,
};

const DONE_TASKS = '## 1. session-store\n\n- [x] 1.1 Write it\n';
const DOCUMENT = '## Responsibility\n\nSessions.\n\n## Interface\n\nget, set.\n\n## Constraints\n\nNone.\n';

// Stands in for OpenSpec: records each call and fails the command it is told to.
function openspecStub(failing = '') {
  return `import { appendFileSync } from 'node:fs';
const args = process.argv.slice(2);
appendFileSync('.git/openspec-calls', args.join(' ') + '\\n');
process.exit(args[0] === '${failing}' ? 1 : 0);
`;
}

// Returns a repository with a finished setup and the change, plus ways to run a
// gate on it and to see what OpenSpec was asked to do.
function createChange(context, files = {}) {
  const repository = createRepository(context);
  const { root, run, write } = repository;

  // Without the pending markers of the template, the setup counts as finished.
  for (const file of ['AGENTS.md', '.scaiffold/context/ARCHITECTURE.md', '.scaiffold/context/RULES.md']) {
    write(file, '# Done\n');
  }
  write('.scaiffold/hooks/commands.sh', '');
  write('.scaiffold/scripts/cli/openspec.mjs', openspecStub());

  for (const [file, content] of Object.entries(ARTIFACTS)) write(`${FOLDER}/${file}`, content);
  for (const [file, content] of Object.entries(files)) write(file, content);

  const gate = (name, change = CHANGE) =>
    run(process.execPath, ['.scaiffold/scripts/cli/gate.mjs', name, ...(change ? [change] : [])]);

  const calls = () => {
    const log = join(root, '.git/openspec-calls');

    return existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n') : [];
  };

  return { ...repository, gate, calls };
}

// The files that take the fixture change from "build" to "archive".
function finishedFiles() {
  return { [`${FOLDER}/tasks.md`]: DONE_TASKS, 'login.test.mjs': PROOF, [COMPONENT_DOC]: DOCUMENT };
}

// Asserts that the gate fails and says why.
function assertRejected(result, reason) {
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, reason);
}

test('a complete change may be implemented', (context) => {
  const { gate, calls } = createChange(context);

  const { status, output } = gate('build');

  assert.equal(status, 0, output);
  assert.match(output, /add-login may be implemented/);
  assert.deepEqual(calls(), ['validate add-login --strict --no-interactive']);
});

test('an unknown gate or a change name that leaves changes/ is refused', (context) => {
  const { gate, calls } = createChange(context);

  assertRejected(gate('deploy'), /usage:/);
  assertRejected(gate('build', ''), /usage:/);
  assertRejected(gate('archive', '../add-login'), /usage:/);
  assertRejected(gate('archive', 'Add-Login'), /usage:/);
  assert.deepEqual(calls(), []);
});

test('a change that does not exist is reported', (context) => {
  const { gate } = createChange(context);

  assertRejected(gate('build', 'other-change'), /openspec\/changes\/other-change does not exist/);
});

test('a change needs its required files and at least one task', (context) => {
  const { gate, write } = createChange(context);

  write(`${FOLDER}/tasks.md`, '## 1. session-store\n');
  assertRejected(gate('build'), /tasks\.md has no tasks/);

  const other = 'openspec/changes/empty-change';
  write(`${other}/notes.txt`, '');

  const result = gate('build', 'empty-change');

  assertRejected(result, /proposal\.md is missing/);
  assert.match(result.output, /tasks\.md is missing/);
});

test('a change is not implemented before the setup is finished', (context) => {
  const { gate } = createChange(context, { 'AGENTS.md': '_Pending: name_\n' });

  assertRejected(gate('build'), /setup is not finished/);
});

test('a change that OpenSpec or the structure check rejects does not pass', (context) => {
  const { gate, write } = createChange(context);

  write('.scaiffold/scripts/cli/openspec.mjs', openspecStub('validate'));
  assertRejected(gate('build'), /add-login is not valid/);

  write('.scaiffold/scripts/cli/openspec.mjs', openspecStub());
  write(`${FOLDER}/tasks.md`, '## 1. other\n\n- [ ] 1.1 Write it\n');
  assertRejected(gate('build'), /has no task group for session-store/);
});

test('a change with open tasks or unproven scenarios is not finished', (context) => {
  const { gate } = createChange(context);

  const result = gate('finish');

  assertRejected(result, /1 unchecked task/);
  assert.match(result.output, UNPROVEN);
});

test('a longer scenario name does not prove a shorter one', (context) => {
  const { gate } = createChange(context, {
    [`${FOLDER}/tasks.md`]: DONE_TASKS,
    'login.test.mjs': `// Scenario: ${SCENARIO} twice\n`,
  });

  assertRejected(gate('finish'), UNPROVEN);
});

test('a finished change needs no component documents until it is archived', (context) => {
  const { gate, calls } = createChange(context, { [`${FOLDER}/tasks.md`]: DONE_TASKS, 'login.test.mjs': PROOF });

  const { status, output } = gate('finish');

  assert.equal(status, 0, output);
  assert.match(output, /add-login may be archived/);

  assertRejected(gate('archive'), /session-store\.md is missing/);
  assert.ok(!calls().some((call) => call.startsWith('archive')));
});

test('archive runs OpenSpec once every condition is met', (context) => {
  const { gate, calls } = createChange(context, finishedFiles());

  const { status, output } = gate('archive');

  assert.equal(status, 0, output);
  assert.equal(calls().at(-1), 'archive add-login -y');
});

test('a failed archive fails the gate', (context) => {
  const { gate, write } = createChange(context, finishedFiles());

  write('.scaiffold/scripts/cli/openspec.mjs', openspecStub('archive'));

  assert.equal(gate('archive').status, 1);
});
