// Rejects a commit message that does not follow Conventional Commits, which
// release-please reads to decide the next version. Only for this repository.
//   node .github/pipelines/check-commit-message.mjs <message file>

import { readFileSync } from 'node:fs';

// "type(scope)!: description", plus the messages that Git writes itself.
const CONVENTIONAL = /^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([\w.-]+\))?!?: \S/;
const FROM_GIT = /^(Merge |Revert |fixup! |squash! )/;

const [subject] = readFileSync(process.argv[2], 'utf8').split('\n');

if (!CONVENTIONAL.test(subject) && !FROM_GIT.test(subject)) {
  console.error('error: use Conventional Commits, such as "feat: add the gate" or "fix(cli): keep user files"');
  process.exit(1);
}
