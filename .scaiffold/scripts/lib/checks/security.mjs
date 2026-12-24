// Rules that keep secrets out of the repository. They read the Git index, which
// is what the commit will contain. This catches common mistakes only: it does
// not replace a secret scanner on the server.

import { spawnSync } from 'node:child_process';

// Formats that are recognisable enough to reject without false alarms.
// Extended regular expressions, as understood by git grep.
const SECRETS = [
  '-----BEGIN [A-Z ]*PRIVATE KEY-----',
  'AKIA[0-9A-Z]{16}', // AWS access key
  'gh[pousr]_[A-Za-z0-9]{36}', // GitHub token
  'github_pat_[A-Za-z0-9_]{60,}', // GitHub fine-grained token
  'xox[baprs]-[0-9A-Za-z-]{20,}', // Slack token
  'npm_[A-Za-z0-9]{36}', // npm token
  'AIza[0-9A-Za-z_-]{35}', // Google API key
  'sk-ant-[A-Za-z0-9_-]{32,}', // Anthropic API key
];

// Environment files that hold no values, and may therefore be committed.
const ENV_EXAMPLE = /\.(example|sample|template)$/;

// Large enough for the output of any realistic repository.
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;

// Runs git and returns its output lines. Status 1 means "nothing found" for
// git grep; anything higher is a failure and must not pass silently.
function git(args) {
  const { status, stdout, stderr } = spawnSync('git', args, { encoding: 'utf8', maxBuffer: MAX_OUTPUT_BYTES });

  if (status === null || status > 1) throw new Error(`git ${args[0]} failed: ${stderr}`);

  return stdout.split('\n').filter(Boolean);
}

// No staged file contains a secret.
function committedSecrets() {
  const patterns = SECRETS.flatMap((pattern) => ['-e', pattern]);
  const matches = git(['grep', '--cached', '-I', '-n', '-E', ...patterns]);

  // Only the place is reported: printing the line would copy the secret to logs.
  return matches.map((match) => {
    const [file, line] = match.split(':');
    return `${file}:${line} looks like a secret: remove it and revoke it`;
  });
}

// No environment file is committed: they hold local secrets.
function committedEnvFiles() {
  const envFiles = git(['ls-files', '--cached', '--', ':(glob)**/.env', ':(glob)**/.env.*']);

  return envFiles
    .filter((file) => !ENV_EXAMPLE.test(file))
    .map((file) => `${file} must not be committed: add it to .gitignore`);
}

export default [committedSecrets, committedEnvFiles];
