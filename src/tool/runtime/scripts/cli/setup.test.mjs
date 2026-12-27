// Tests for setup.mjs: how Claude Code is made to load AGENTS.md.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { createRepository } from '../commit/repository.test-helper.mjs';

// Returns a repository where the setup runs offline: there is nothing to install.
function createProject(context) {
  const repository = createRepository(context);
  const lock = { name: 'fixture', lockfileVersion: 3, requires: true, packages: { '': { name: 'fixture' } } };
  repository.write('.scaiffold/package.json', '{ "name": "fixture", "private": true }\n');
  repository.write('.scaiffold/package-lock.json', `${JSON.stringify(lock)}\n`);

  const setup = () => {
    const { status, output } = repository.run(process.execPath, ['.scaiffold/scripts/cli/setup.mjs', 'claude']);
    assert.equal(status, 0, output);
  };
  const claude = join(repository.root, 'CLAUDE.md');

  return { ...repository, setup, claude };
}

test('Scenario: Project with its own CLAUDE.md', (context) => {
  const { setup, write, claude } = createProject(context);
  write('CLAUDE.md', '# Mine\n');

  setup();
  setup();

  assert.equal(readFileSync(claude, 'utf8'), '# Mine\n\n@AGENTS.md\n');
});

test('Scenario: Project without CLAUDE.md', (context) => {
  const { setup, claude } = createProject(context);

  setup();

  assert.ok(!existsSync(claude));
});
