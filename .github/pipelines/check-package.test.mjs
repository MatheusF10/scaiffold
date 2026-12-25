import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contentErrors } from './check-package.mjs';

const BUILT = ['dist/tool/cli/cli.mjs', 'dist/template/AGENTS.md'];

test('the package check accepts the build and the files npm adds', () => {
  assert.deepEqual(contentErrors([...BUILT, 'package.json', 'README.md', 'docs/banner.svg'], BUILT), []);
});

test('the package check rejects any other path', () => {
  const others = ['AGENTS.md', '.scaiffold/context/RULES.md', 'dist/tool/cli/cli.test.mjs', 'dist/old.mjs'];

  assert.deepEqual(contentErrors([...BUILT, ...others], BUILT), [
    `The npm package must not hold: ${others.join(', ')}`,
  ]);
});

test('the package check reports a missing built file', () => {
  assert.deepEqual(contentErrors([BUILT[0]], BUILT), ['The npm package is missing: dist/template/AGENTS.md']);
});
