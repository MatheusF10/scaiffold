// Tests for context.mjs: what may be written and what AGENTS.md shows.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { createRepository } from '../commit/repository.test-helper.mjs';

// Returns a repository plus ways to run the script and read the two files.
function createProject(context) {
  const repository = createRepository(context);
  const script = (...args) => repository.run(process.execPath, ['.scaiffold/scripts/cli/context.mjs', ...args]);
  const text = (file) => readFileSync(join(repository.root, file), 'utf8');
  const files = () => [text('AGENTS.md'), text('.scaiffold/project.json')];

  return { ...repository, script, text, files };
}

test('Scenario: Block is rendered', (context) => {
  const { script, text } = createProject(context);

  assert.equal(script('set', 'purpose', 'Sells books').status, 0);
  assert.equal(script('add', 'structure', 'src/shop: the storefront').status, 0);

  const agents = text('AGENTS.md');
  assert.match(agents, /- Purpose: Sells books/);
  assert.match(agents, /### Structure\n\n- src\/shop: the storefront/);
  assert.match(agents, /- Code must be clean and readable/);
});

test('Scenario: Own text is kept', (context) => {
  const { script, write, text } = createProject(context);
  const before = `# Mine\n\nBefore.\n\n${text('AGENTS.md').replace('# AGENTS.md\n\n', '')}\nAfter.\n`;
  write('AGENTS.md', before.replaceAll('\n', '\r\n'));

  assert.equal(script('set', 'name', 'shop').status, 0);

  const agents = text('AGENTS.md');
  assert.ok(agents.startsWith('# Mine\r\n\r\nBefore.\r\n'));
  assert.ok(agents.endsWith('\r\nAfter.\r\n'));
  assert.match(agents, /- Name: shop/);
});

test('a project with its own AGENTS.md gets the block at the end', (context) => {
  const { script, write, text } = createProject(context);
  write('AGENTS.md', '# Mine\n');

  assert.equal(script('render').status, 0);
  assert.match(text('AGENTS.md'), /^# Mine\n\n<!-- scaiffold:start -->/);
});

test('Scenario: Invalid entry is refused', (context) => {
  const { script, files } = createProject(context);
  const before = files();

  const refused = [
    ['set', 'colour', 'blue'],
    ['add', 'code', '```js```'],
    ['add', 'code', '<!-- scaiffold:end -->'],
    ['add', 'code', '## A heading'],
    ['add', 'code', 'two\nlines'],
    ['add', 'code', 'x'.repeat(201)],
    ['add', 'commands', 'x'.repeat(201)],
    ['set', 'code', 'not the way to fill a list'],
    ['add', 'purpose', 'not a list'],
    ['remove', 'code', '1'],
    ['constructor'],
  ];

  for (const args of refused) assert.equal(script(...args).status, 1, args.join(' '));
  assert.deepEqual(files(), before);
});

test('Scenario: Block is full', (context) => {
  const { script, write, files } = createProject(context);
  write(
    '.scaiffold/project.json',
    JSON.stringify({ architecture: { flows: Array.from({ length: 140 }, (_, n) => `flow ${n}`) } }),
  );
  const before = files();

  const { status, output } = script('add', 'structure', 'one more');

  assert.equal(status, 1);
  assert.match(output, /shorten or remove entries/);
  assert.deepEqual(files(), before);
});

test('entries are removed by number, and no text means nothing to say', (context) => {
  const { script, text } = createProject(context);
  script('add', 'flows', 'first');
  script('add', 'flows', 'second');

  assert.equal(script('add', 'flows', 'second').status, 1);
  assert.equal(script('remove', 'flows', '1').status, 0);
  assert.equal(script('set', 'users').status, 0);

  assert.deepEqual(JSON.parse(text('.scaiffold/project.json')), {
    project: { users: '' },
    architecture: { flows: ['second'] },
  });
});

test('next passes over a question left for later', (context) => {
  const { script } = createProject(context);

  assert.match(script('next').output, /id: name/);
  assert.match(script('next', '--after', 'name').output, /id: purpose/);
});

test('a command is read from standard input and verify reports its failure', (context) => {
  const { root, script, text, run } = createProject(context);

  // Through a shell, so that the text reaches the script on standard input.
  const piped = run('sh', [
    '-c',
    `cd "$0" && printf '%s' 'false' | node .scaiffold/scripts/cli/context.mjs add commands -`,
    root,
  ]);
  assert.equal(piped.status, 0, piped.output);
  assert.match(text('.scaiffold/project.json'), /"false"/);

  // Every other question must be answered before the checks run.
  for (let next = script('next').stdout; !next.startsWith('done'); next = script('next').stdout) {
    script('set', next.match(/^id: (\S+)/)[1]);
  }

  const { status, output } = script('verify');

  assert.equal(status, 1);
  assert.match(output, /setup finished with warnings/);
});

test('a field outside its group is refused', (context) => {
  const { script, write } = createProject(context);

  for (const file of [{ name: 'shop' }, { rules: { name: 'shop' } }, { project: [] }]) {
    write('.scaiffold/project.json', JSON.stringify(file));

    assert.equal(script('render').status, 1, JSON.stringify(file));
  }
});

test('short lists stay on one line, in the layout of the project', (context) => {
  const { script, write, text } = createProject(context);
  const long = 'a flow that is long enough to push its whole list well past eighty columns';

  script('add', 'quality', 'Biome');
  script('add', 'flows', long);
  assert.match(text('.scaiffold/project.json'), /^ {4}"quality": \["Biome"\]$/m);
  assert.match(text('.scaiffold/project.json'), /^ {4}"flows": \[\n {6}"a flow/m);

  write('biome.json', '{ "formatter": { "lineWidth": 120 } }');
  script('add', 'code', 'Short');

  // Biome indents with tabs unless told otherwise, and 120 columns fit the flow.
  assert.match(text('.scaiffold/project.json'), /^\t\t"flows": \["a flow[^\n]*"\]$/m);
});
