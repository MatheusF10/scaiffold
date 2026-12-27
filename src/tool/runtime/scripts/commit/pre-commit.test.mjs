import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { createRepository } from './repository.test-helper.mjs';

const PROJECT = '.scaiffold/project.json';

// A project file with these commit commands. It leaves the setup pending, so the
// block of AGENTS.md is the one already rendered.
const commands = (...list) => ({ [PROJECT]: JSON.stringify({ commands: list }) });

test('Scenario: Commit without warnings', (context) => {
  const repository = createRepository(context);

  const { status, output } = repository.check();

  assert.equal(status, 0);
  assert.doesNotMatch(output, /WARNINGS|REJECTED/);
});

// Scenario: Command fails
test('Scenario: Project command fails', (context) => {
  const repository = createRepository(context);
  repository.commit(commands('false', 'echo not-reached >&2'));
  repository.git('config', 'core.hooksPath', '.scaiffold/hooks');
  repository.stage({ 'a.js': 'const a = 1;\n' });

  // Through Git, to prove that the hook itself lets the commit go.
  const { status, output } = repository.git('commit', '-m', 'change');

  assert.equal(status, 0);
  assert.match(output, /the command "false" of \.scaiffold\/project\.json failed/);
  assert.doesNotMatch(output, /^not-reached/m);
});

test('Scenario: Several steps fail', (context) => {
  const repository = createRepository(context);
  repository.commit(commands('false'));
  repository.stage({ 'notes.md': '# Notes\n' });

  const { status, output } = repository.check();

  assert.equal(status, 0);
  assert.match(output, /WARNINGS: 2/);
  assert.match(output, /notes\.md is not expected/);
  assert.match(output, /the command "false" of/);
});

test('Scenario: Commit with warnings', (context) => {
  const repository = createRepository(context);
  repository.commit(commands('echo command-output >&2', 'false'));

  const { stderr } = repository.check();

  assert.match(stderr, /command-output[\s\S]*WARNINGS: 1/);
  assert.match(stderr.trimEnd().split('\n').at(-1), /^=+$/);
});

test('Scenario: Strict run with a warning', (context) => {
  const repository = createRepository(context);
  repository.commit(commands('false'));

  assert.equal(repository.check({ args: ['--strict'] }).status, 1);
});

test('Scenario: Pull request with warnings', (context) => {
  const repository = createRepository(context);
  repository.commit(commands('false'));
  const summary = join(repository.root, 'summary.md');

  const { status, stdout } = repository.check({ env: { GITHUB_ACTIONS: 'true', GITHUB_STEP_SUMMARY: summary } });

  assert.equal(status, 0);
  assert.match(stdout, /^::warning::the command/m);
  assert.match(readFileSync(summary, 'utf8'), /1 problem/);
});

test('a message cannot inject a workflow command', (context) => {
  const repository = createRepository(context);
  repository.write(
    '.scaiffold/scripts/commit/rules/hostile.mjs',
    "export default [() => ['50% done\\n::add-mask::x']];\n",
  );

  const { stdout } = repository.check({ env: { GITHUB_ACTIONS: 'true' } });

  assert.match(stdout, /^::warning::50%25 done%0A::add-mask::x$/m);
  assert.doesNotMatch(stdout, /^::add-mask/m);
});

test('Scenario: Block edited by hand', (context) => {
  const repository = createRepository(context);
  const agents = readFileSync(join(repository.root, 'AGENTS.md'), 'utf8');
  repository.write('AGENTS.md', agents.replace('## Security', '## Safety'));

  const { status, output } = repository.check();

  assert.equal(status, 0);
  assert.match(
    output,
    /AGENTS\.md does not match its sources: run node \.scaiffold\/scripts\/cli\/context\.mjs render/,
  );
});

test('Scenario: Import is missing', (context) => {
  for (const file of ['CLAUDE.md', 'CLAUDE.local.md']) {
    const repository = createRepository(context);
    repository.write(file, 'Read `@AGENTS.md`.\n');

    const { status, output } = repository.check();

    assert.equal(status, 0);
    assert.match(output, /does not import AGENTS\.md/);

    repository.write(file, '@AGENTS.md\n');
    assert.doesNotMatch(repository.check().output, /does not import/);
  }
});
