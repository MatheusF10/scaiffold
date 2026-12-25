import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
    'AGENTS.md',
    '.scaiffold/context/ARCHITECTURE.md',
    '.scaiffold/context/RULES.md',
    '.scaiffold/hooks/commands.sh',
    '.scaiffold/hooks/pre-commit',
    '.scaiffold/config/paths.json',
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
  writeFileSync('AGENTS.md', 'mine');

  assert.deepEqual(copyTemplate(SOURCE), ['AGENTS.md']);
  assert.equal(readFileSync('AGENTS.md', 'utf8'), 'mine');
});
