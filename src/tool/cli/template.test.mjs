import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from '../../../scripts/build.mjs';
import { addWorkflow, CI_TEMPLATE, CI_WORKFLOW, copyTemplate } from './template.mjs';

// Installs from a build, as the package does.
const REPOSITORY = fileURLToPath(new URL('../../..', import.meta.url));
const SOURCE = mkdtempSync(join(tmpdir(), 'scaiffold-'));
build(REPOSITORY, SOURCE);
after(() => rmSync(SOURCE, { recursive: true, force: true }));

// Moves to an empty folder until the test ends.
function enterEmptyProject(context) {
  const previous = process.cwd();
  const root = mkdtempSync(join(tmpdir(), 'scaiffold-'));
  process.chdir(root);
  context.after(() => {
    process.chdir(previous);
    rmSync(root, { recursive: true, force: true });
  });
}

test('Scenario: Install with the CI flag', (context) => {
  enterEmptyProject(context);

  assert.deepEqual(addWorkflow(SOURCE, true), []);
  assert.equal(readFileSync(CI_WORKFLOW, 'utf8'), readFileSync(join(SOURCE, CI_TEMPLATE), 'utf8'));
});

test('Scenario: Install without the CI flag', (context) => {
  enterEmptyProject(context);

  assert.deepEqual(addWorkflow(SOURCE, false), []);
  assert.ok(!existsSync(CI_WORKFLOW));
});

test('Scenario: Install in an empty project', (context) => {
  enterEmptyProject(context);

  assert.deepEqual(copyTemplate(SOURCE), []);

  const installed = [
    '.scaiffold/project.json',
    '.scaiffold/hooks/pre-commit',
    '.scaiffold/config/core.json',
    '.scaiffold/scripts/cli/context.mjs',
    '.scaiffold/scripts/cli/setup.mjs',
    '.scaiffold/scripts/lib/files.mjs',
    '.scaiffold/scripts/lib/tools.mjs',
    '.scaiffold/scripts/lib/root.mjs',
    '.scaiffold/skills/scaiffold-setup/SKILL.md',
    '.scaiffold/package.json',
    '.scaiffold/package-lock.json',
  ];
  for (const file of installed) assert.ok(existsSync(file), `${file} was not installed`);
  assert.ok(!existsSync('.scaiffold/scripts/commit/pre-commit.test.mjs'));
});

test('Scenario: Existing files are kept', (context) => {
  enterEmptyProject(context);
  mkdirSync('.scaiffold');
  writeFileSync('.scaiffold/project.json', '{"name":"mine"}');

  assert.deepEqual(copyTemplate(SOURCE), ['.scaiffold/project.json']);
  assert.equal(readFileSync('.scaiffold/project.json', 'utf8'), '{"name":"mine"}');
});

// Runs one of the installed scripts in the current project.
function runInstalled(script, ...args) {
  const result = spawnSync(process.execPath, [`.scaiffold/scripts/cli/${script}`, ...args], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}

for (const [kind, own] of [
  ['an empty project', null],
  ['a project with its own AGENTS.md', '# Mine\n'],
]) {
  test(`the block is rendered in ${kind}`, (context) => {
    enterEmptyProject(context);
    if (own) writeFileSync('AGENTS.md', own);
    copyTemplate(SOURCE);

    runInstalled('context.mjs', 'render');

    const agents = readFileSync('AGENTS.md', 'utf8');
    assert.ok(agents.startsWith(own ?? '# AGENTS.md\n'));
    assert.match(agents, /<!-- scaiffold:start -->[\s\S]*<!-- scaiffold:end -->/);
  });
}

test('Scenario: Skills are installed', (context) => {
  enterEmptyProject(context);
  copyTemplate(SOURCE);

  const skill = (name) => readFileSync(`.scaiffold/skills/scaiffold-${name}/SKILL.md`, 'utf8');

  assert.match(skill('explain'), /Write no files/);
  assert.match(skill('sync'), /Write only the changes the user approved/);
  assert.match(skill('sync'), /context\.mjs/);
});
