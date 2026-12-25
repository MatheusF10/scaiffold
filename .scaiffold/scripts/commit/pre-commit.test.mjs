import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { createRepository } from './repository.test-helper.mjs';

const COMMANDS = '.scaiffold/hooks/commands.sh';

test('Scenario: Commit without warnings', (context) => {
  const repository = createRepository(context);

  const { status, output } = repository.check();

  assert.equal(status, 0);
  assert.doesNotMatch(output, /WARNINGS|REJECTED/);
});

test('Scenario: Project command fails', (context) => {
  const repository = createRepository(context);
  repository.commit({ [COMMANDS]: 'false\necho not-reached\n' });
  repository.git('config', 'core.hooksPath', '.scaiffold/hooks');
  repository.stage({ 'a.js': 'const a = 1;\n' });

  // Through Git, to prove that the hook itself lets the commit go.
  const { status, output } = repository.git('commit', '-m', 'change');

  assert.equal(status, 0);
  assert.match(output, /a command in \.scaiffold\/hooks\/commands\.sh failed/);
  assert.doesNotMatch(output, /not-reached/);
});

test('Scenario: Several steps fail', (context) => {
  const repository = createRepository(context);
  repository.commit({ [COMMANDS]: 'false\n' });
  repository.stage({ 'notes.md': '# Notes\n' });

  const { status, output } = repository.check();

  assert.equal(status, 0);
  assert.match(output, /WARNINGS: 2/);
  assert.match(output, /notes\.md is not expected/);
  assert.match(output, /commands\.sh failed/);
});

test('Scenario: Commit with warnings', (context) => {
  const repository = createRepository(context);
  repository.commit({ [COMMANDS]: 'echo command-output >&2\nfalse\n' });

  const { stderr } = repository.check();

  assert.match(stderr, /command-output[\s\S]*WARNINGS: 1/);
  assert.match(stderr.trimEnd().split('\n').at(-1), /^=+$/);
});

test('Scenario: Strict run with a warning', (context) => {
  const repository = createRepository(context);
  repository.commit({ [COMMANDS]: 'false\n' });

  assert.equal(repository.check({ args: ['--strict'] }).status, 1);
});

test('Scenario: Pull request with warnings', (context) => {
  const repository = createRepository(context);
  repository.commit({ [COMMANDS]: 'false\n' });
  const summary = join(repository.root, 'summary.md');

  const { status, stdout } = repository.check({ env: { GITHUB_ACTIONS: 'true', GITHUB_STEP_SUMMARY: summary } });

  assert.equal(status, 0);
  assert.match(stdout, /^::warning::a command in/m);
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
