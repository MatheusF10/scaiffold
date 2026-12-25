import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const REPOSITORY = fileURLToPath(new URL('..', import.meta.url));

// What the project owns inside .scaiffold/, and dev.mjs must leave alone.
const PROJECT_FILES = [
  '.scaiffold/context/RULES.md',
  '.scaiffold/agents/scaiffold-reviewer.md',
  '.scaiffold/hooks/commands.sh',
  '.scaiffold/hooks/commit-msg',
];

// The variables of an outer Git hook must not reach the fixture.
function cleanEnv() {
  return Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(GIT_|SCAIFFOLD_)/.test(name)));
}

// Returns a repository holding the sources and the scripts that generate from
// them, as a fresh clone does. It is removed when the test ends.
function freshClone(context) {
  const root = mkdtempSync(join(tmpdir(), 'scaiffold-'));
  context.after(() => rmSync(root, { recursive: true, force: true }));

  const run = (command, ...args) => {
    const result = spawnSync(command, args, { cwd: root, encoding: 'utf8', env: cleanEnv(), timeout: 60000 });

    return { ...result, output: `${result.stdout}${result.stderr}` };
  };

  const write = (file, content) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  };

  for (const item of ['scripts', 'src']) cpSync(join(REPOSITORY, item), join(root, item), { recursive: true });

  // Nothing to install, so that the test works offline: an empty package, its
  // lockfile and a stand-in for the OpenSpec CLI.
  const lock = { name: 'fixture', lockfileVersion: 3, requires: true, packages: { '': { name: 'fixture' } } };
  write('src/tool/runtime/package.json', `${JSON.stringify({ name: 'fixture', private: true }, null, 2)}\n`);
  write('src/tool/runtime/package-lock.json', `${JSON.stringify(lock, null, 2)}\n`);
  write('src/tool/runtime/scripts/cli/openspec.mjs', '');
  run('git', 'init', '-q');

  const dev = (...args) => run(process.execPath, 'scripts/dev.mjs', ...args);
  const exists = (file) => existsSync(join(root, file));
  const text = (file) => readFileSync(join(root, file), 'utf8');

  return { root, run, write, dev, exists, text };
}

test('Scenario: Fresh clone is prepared', (context) => {
  const clone = freshClone(context);

  const { status, output } = clone.dev('claude');

  assert.equal(status, 0, output);
  assert.equal(clone.run('git', 'config', 'core.hooksPath').stdout.trim(), '.scaiffold/hooks');
  assert.ok(clone.exists('.scaiffold/hooks/pre-commit'));
  assert.ok(clone.exists('.claude/skills/scaiffold-setup/SKILL.md'));
  assert.ok(!clone.exists('.scaiffold/scripts/commit/pre-commit.test.mjs'));
});

test('Scenario: Source is removed', (context) => {
  const clone = freshClone(context);
  clone.dev('claude');

  rmSync(join(clone.root, 'src/tool/runtime/scripts/cli/check.mjs'));
  rmSync(join(clone.root, 'src/tool/runtime/skills/scaiffold-agent'), { recursive: true });
  const { status, output } = clone.dev('claude');

  assert.equal(status, 0, output);
  assert.ok(!clone.exists('.scaiffold/scripts/cli/check.mjs'));
  assert.ok(!clone.exists('.scaiffold/skills/scaiffold-agent'));
  assert.ok(!clone.exists('.claude/skills/scaiffold-agent'));
});

test('Scenario: Project files survive', (context) => {
  const clone = freshClone(context);
  for (const file of PROJECT_FILES) clone.write(file, 'mine\n');

  const { status, output } = clone.dev('claude');

  assert.equal(status, 0, output);
  for (const file of PROJECT_FILES) assert.equal(clone.text(file), 'mine\n');
});

test('Scenario: Generated copy is outdated', (context) => {
  const clone = freshClone(context);
  clone.dev('claude');
  assert.equal(clone.dev('--check').status, 0);

  clone.write('src/tool/runtime/config/paths.json', '{}\n');
  const { status, output } = clone.dev('--check');

  assert.equal(status, 1);
  assert.match(output, /\.scaiffold\/config\/paths\.json differs from src\/: run npm run dev/);

  // The shared helpers are generated too, although they are not under runtime/.
  clone.write('src/utils/tools.mjs', `${clone.text('src/utils/tools.mjs')}// changed\n`);
  assert.match(clone.dev('--check').output, /\.scaiffold\/scripts\/lib\/tools\.mjs differs/);
});

test('Scenario: Generated copy is outdated, and the commit succeeds with a warning', (context) => {
  const clone = freshClone(context);
  clone.dev('claude');
  cpSync(join(REPOSITORY, 'src/template/AGENTS.md'), join(clone.root, 'AGENTS.md'));
  cpSync(join(REPOSITORY, 'src/template/.scaiffold/context'), join(clone.root, '.scaiffold/context'), {
    recursive: true,
  });
  clone.write('.scaiffold/hooks/commands.sh', 'node scripts/dev.mjs --check\n');
  clone.write('src/tool/runtime/config/questions.json', '[]\n');

  clone.run('git', 'add', 'AGENTS.md');
  const identity = ['-c', 'user.name=test', '-c', 'user.email=test@example.com'];
  const { status, output } = clone.run('git', ...identity, 'commit', '-m', 'change');

  assert.equal(status, 0, output);
  assert.match(output, /run npm run dev/);
  assert.match(output, /a command in \.scaiffold\/hooks\/commands\.sh failed/);
});
