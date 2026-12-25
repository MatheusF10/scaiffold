import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const REPOSITORY = fileURLToPath(new URL('..', import.meta.url));

// Returns an empty folder that is removed when the test ends.
function temporaryFolder(context) {
  const root = mkdtempSync(join(tmpdir(), 'scaiffold-'));
  context.after(() => rmSync(root, { recursive: true, force: true }));

  return root;
}

// Writes a file, creating its folders.
function write(root, file, content = '') {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), content);
}

test('Scenario: Test files stay out', (context) => {
  const root = temporaryFolder(context);
  write(root, 'src/tool/cli/cli.mjs');
  write(root, 'src/tool/cli/cli.test.mjs');
  write(root, 'src/tool/runtime/scripts/repository.test-helper.mjs');
  write(root, 'src/utils/files.mjs');
  write(root, 'src/utils/files.test.mjs');

  build(root);

  assert.ok(existsSync(join(root, 'dist/tool/cli/cli.mjs')));
  assert.ok(!existsSync(join(root, 'dist/tool/cli/cli.test.mjs')));
  assert.ok(!existsSync(join(root, 'dist/tool/runtime/scripts/repository.test-helper.mjs')));
  assert.ok(!existsSync(join(root, 'dist/tool/runtime/scripts/lib/files.test.mjs')));
});

test('the shared helpers are also put next to the installed scripts', (context) => {
  const root = temporaryFolder(context);
  write(root, 'src/utils/files.mjs');

  build(root);

  assert.ok(existsSync(join(root, 'dist/utils/files.mjs')));
  assert.ok(existsSync(join(root, 'dist/tool/runtime/scripts/lib/files.mjs')));
});

test('Scenario: Removed source', (context) => {
  const root = temporaryFolder(context);
  write(root, 'src/utils/kept.mjs');
  write(root, 'src/utils/removed.mjs');
  build(root);

  rmSync(join(root, 'src/utils/removed.mjs'));
  build(root);

  assert.ok(existsSync(join(root, 'dist/tool/runtime/scripts/lib/kept.mjs')));
  assert.ok(!existsSync(join(root, 'dist/tool/runtime/scripts/lib/removed.mjs')));
});

test('Scenario: Repository documentation stays out', (context) => {
  const root = temporaryFolder(context);
  write(root, 'AGENTS.md', 'this project');
  write(root, '.scaiffold/context/RULES.md', 'this project');
  write(root, '.scaiffold/hooks/commands.sh', 'this project');
  write(root, 'src/template/AGENTS.md', 'blank');
  write(root, 'src/template/.scaiffold/context/RULES.md', 'blank');
  write(root, 'src/template/.scaiffold/hooks/commands.sh', 'blank');
  write(root, 'src/utils/files.mjs');

  build(root);

  for (const file of ['AGENTS.md', '.scaiffold/context/RULES.md', '.scaiffold/hooks/commands.sh']) {
    assert.equal(readFileSync(join(root, 'dist/template', file), 'utf8'), 'blank');
  }
});

// Packs a copy of what a clean clone holds, so that the real dist/ is not
// touched while other tests run.
test('Scenario: Package is built', (context) => {
  const root = temporaryFolder(context);
  for (const item of ['package.json', 'README.md', 'docs/banner.svg', 'scripts', 'src']) {
    cpSync(join(REPOSITORY, item), join(root, item), { recursive: true });
  }

  const report = execSync('npm pack --dry-run --json', { cwd: root, encoding: 'utf8', timeout: 60000 });
  const files = JSON.parse(report)[0].files.map(({ path }) => path);

  for (const file of [
    'dist/tool/cli/cli.mjs',
    'dist/tool/runtime/scripts/cli/gate.mjs',
    'dist/tool/runtime/scripts/lib/files.mjs',
    'dist/template/AGENTS.md',
  ]) {
    assert.ok(files.includes(file), `${file} is not in the package`);
  }

  const published = /^(dist\/(tool|utils|template)\/|docs\/banner\.svg$|package\.json$|README\.md$)/;
  assert.deepEqual(
    files.filter((file) => !published.test(file)),
    [],
  );
});
