import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRepository, SECRET } from '../repository.test-helper.mjs';

test('Scenario: Commit adds a secret', (context) => {
  const repository = createRepository(context);
  repository.stage({ 'config.js': `const a = 1;\nconst key = '${SECRET}';\n` });

  const { status, output } = repository.check();

  assert.equal(status, 1);
  assert.match(output, /config\.js:2 looks like a secret/);
  assert.ok(!output.includes(SECRET));
});

test('Scenario: Commit adds an env file', (context) => {
  const repository = createRepository(context);
  repository.stage({ '.env': 'A=1\n', '.env.example': 'A=\n' });

  const { status, output } = repository.check();

  assert.equal(status, 1);
  assert.match(output, /\.env must not be committed/);
  assert.doesNotMatch(output, /\.env\.example/);
});

test('Scenario: Repository already holds a secret', (context) => {
  const repository = createRepository(context);
  repository.commit({ 'old.js': `'${SECRET}';\n`, '.env': 'A=1\n' });
  repository.stage({ 'new.js': 'const a = 1;\n' });

  const { status, output } = repository.check();

  assert.equal(status, 0);
  assert.match(output, /old\.js:1 already holds/);
  assert.match(output, /\.env is tracked by Git/);
});

test('moving and editing a file does not make its secret new', (context) => {
  const repository = createRepository(context);
  repository.commit({ 'old.js': `'${SECRET}';\nconst a = 1;\nconst b = 2;\nconst c = 3;\n` });
  repository.git('mv', 'old.js', 'new name.js');
  repository.stage({ 'new name.js': `'${SECRET}';\nconst a = 1;\nconst b = 2;\nconst c = 4;\n` });

  const { status, output } = repository.check();

  assert.equal(status, 0);
  assert.match(output, /new name\.js:1 already holds/);
});

test('Scenario: Pull request adds a secret', (context) => {
  const repository = createRepository(context);
  const base = repository.git('rev-parse', 'HEAD').stdout.trim();
  repository.commit({ 'config.js': `'${SECRET}';\n` });

  const { status, output } = repository.check({ env: { SCAIFFOLD_BASE: base } });

  assert.equal(status, 1);
  assert.match(output, /config\.js:1 looks like a secret/);
});

test('Scenario: Base cannot be resolved', (context) => {
  const repository = createRepository(context);
  repository.commit({ 'config.js': `'${SECRET}';\n` });

  const { status, output } = repository.check({ env: { SCAIFFOLD_BASE: '0'.repeat(40) } });

  assert.equal(status, 1);
  assert.match(output, /config\.js:1 looks like a secret/);
});

test('Scenario: Secret scan cannot run', (context) => {
  const repository = createRepository(context);
  repository.write(
    '.scaiffold/scripts/commit/rules/broken.mjs',
    "function broken() {\n  throw new Error('no scanner');\n}\nexport const blocking = [broken];\n",
  );

  const { status, output } = repository.check();

  assert.equal(status, 1);
  assert.match(output, /check broken could not run/);
});
