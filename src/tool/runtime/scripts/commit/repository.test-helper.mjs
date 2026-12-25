// A throwaway repository with the scaffold in it, for the tests of the commit
// checks.

import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// src/, found from here: the helpers are only next to these scripts once built.
const SOURCE = fileURLToPath(new URL('../../../..', import.meta.url));

// Where each part of the fixture comes from in src/, and where it goes in it.
const COPIED = {
  'template/AGENTS.md': 'AGENTS.md',
  'template/.scaiffold/context': '.scaiffold/context',
  'template/.scaiffold/hooks/commands.sh': '.scaiffold/hooks/commands.sh',
  'tool/runtime/config': '.scaiffold/config',
  'tool/runtime/hooks/pre-commit': '.scaiffold/hooks/pre-commit',
  'tool/runtime/scripts': '.scaiffold/scripts',
  'tool/runtime/skills': '.scaiffold/skills',
  utils: '.scaiffold/scripts/lib',
};

// Built at run time, so that this repository's own scan does not find it.
export const SECRET = `AKIA${'A1B2C3D4'.repeat(2)}`;

// The variables of an outer Git hook or workflow must not reach the fixture.
function cleanEnv(extra) {
  const entries = Object.entries(process.env).filter(([name]) => !/^(GIT_|GITHUB_|SCAIFFOLD_)/.test(name));

  return { ...Object.fromEntries(entries), ...extra };
}

// Returns a repository that is removed when the test ends.
export function createRepository(context) {
  const root = mkdtempSync(join(tmpdir(), 'scaiffold-'));
  context.after(() => rmSync(root, { recursive: true, force: true }));

  const run = (command, args, env = {}) => {
    const result = spawnSync(command, args, { cwd: root, encoding: 'utf8', env: cleanEnv(env), timeout: 60000 });

    return { ...result, output: `${result.stdout}${result.stderr}` };
  };

  const write = (file, content) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  };

  const git = (...args) => run('git', args);

  // Writes the files and stages them.
  const stage = (files = {}) => {
    for (const [file, content] of Object.entries(files)) write(file, content);
    git('add', '-A');
  };

  // Commits without running any hook, and returns the commit.
  const commit = (files) => {
    stage(files);
    git('commit', '-q', '--no-verify', '-m', 'commit');

    return git('rev-parse', 'HEAD').stdout.trim();
  };

  const check = ({ args = [], env } = {}) =>
    run(process.execPath, ['.scaiffold/scripts/commit/pre-commit.mjs', ...args], env);

  for (const [from, to] of Object.entries(COPIED)) cpSync(join(SOURCE, from), join(root, to), { recursive: true });

  // OpenSpec is not installed here: a stand-in that accepts everything.
  write('.scaiffold/scripts/cli/openspec.mjs', '');

  git('init', '-q');
  git('config', 'user.name', 'test');
  git('config', 'user.email', 'test@example.com');
  git('config', 'core.autocrlf', 'false');
  git('config', 'core.hooksPath', '.git/hooks');
  commit();

  return { root, run, write, git, commit, stage, check };
}
