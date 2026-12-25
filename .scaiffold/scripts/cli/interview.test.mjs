import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { createRepository } from '../commit/repository.test-helper.mjs';

const COMMANDS = '.scaiffold/hooks/commands.sh';

test('the commands answer is written to their file and verify reports warnings', (context) => {
  const repository = createRepository(context);
  const interview = (...args) => repository.run(process.execPath, ['.scaiffold/scripts/cli/interview.mjs', ...args]);

  assert.equal(interview('answer', 'commands', 'false').status, 0);
  assert.match(readFileSync(join(repository.root, COMMANDS), 'utf8'), /^false$/m);

  // Every other question must be answered before the checks run.
  for (let next = interview('next').stdout; !next.startsWith('done'); next = interview('next').stdout) {
    interview('skip', next.match(/^id: (\S+)/)[1]);
  }

  const { status, output } = interview('verify');

  assert.equal(status, 1);
  assert.match(output, /setup finished with warnings/);
});
