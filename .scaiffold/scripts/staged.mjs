// Warns when the files on disk differ from what is staged: the other checks read
// the disk, so they may be passing on something the commit will not contain. It
// never blocks, so that partial commits stay possible.
//
// Run by .scaiffold/hooks/pre-commit.

import { spawnSync } from 'node:child_process';
import { ROOT } from './lib/files.mjs';

// Runs git and returns the file names it lists.
function filesFrom(args) {
  const { status, stdout, stderr } = spawnSync('git', [...args, '-z'], { encoding: 'utf8' });
  if (status !== 0) throw new Error(`git ${args[0]} failed: ${stderr}`);

  return stdout.split('\0').filter(Boolean);
}

process.chdir(ROOT);

const files = [...filesFrom(['diff', '--name-only']), ...filesFrom(['ls-files', '--others', '--exclude-standard'])];

for (const file of files) console.warn(`warning: ${file} is not staged, but the checks read it`);

if (files.length) {
  console.warn('To check only the commit: git stash push --keep-index --include-untracked, then git stash pop.');
}
