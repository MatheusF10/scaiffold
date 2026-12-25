import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { addWorkflow, CI_TEMPLATE, CI_WORKFLOW } from './template.mjs';

const SOURCE = fileURLToPath(new URL('..', import.meta.url));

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
