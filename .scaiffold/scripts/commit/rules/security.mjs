// Rules that keep secrets out of the repository. They read the Git index, which
// is what the commit will contain. What the commit adds is rejected ("blocking");
// what the repository already held only warns (the default export). This catches
// common mistakes only: it does not replace a secret scanner on the server.
//
// "Adds" means compared with HEAD. On GitHub nothing is staged, so the workflow
// sets SCAIFFOLD_BASE to the commit to compare with instead.

import { spawnSync } from 'node:child_process';
import { basename } from 'node:path/posix';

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

// The header of a diff hunk: the first added line and how many there are.
const HUNK = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm;

// Large enough for the output of any realistic repository.
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;

// Runs git and returns its output. Status 1 means "nothing found" for git grep;
// anything higher is a failure and must not pass silently.
function git(args) {
  const { status, stdout, stderr } = spawnSync('git', args, { encoding: 'utf8', maxBuffer: MAX_OUTPUT_BYTES });

  if (status === null || status > 1) throw new Error(`git ${args[0]} failed: ${stderr}`);

  return stdout;
}

// Returns what the index is compared with: nothing for HEAD, the base commit, or
// null when a base was asked for and is not available.
function baseArgs() {
  const base = process.env.SCAIFFOLD_BASE;
  if (!base) return [];

  const commit = git(['rev-parse', '--verify', '--quiet', '--end-of-options', `${base}^{commit}`]).trim();

  return commit ? [commit] : null;
}

// Returns the files that differ from the base, each with its status and, when it
// was renamed, its previous name. Returns null when there is no usable base.
function changes() {
  const base = baseArgs();
  if (!base) return null;

  const fields = git(['diff', '--cached', '--name-status', '-z', '-M', ...base])
    .split('\0')
    .filter(Boolean);
  const result = new Map();

  for (let index = 0; index < fields.length; ) {
    const status = fields[index++][0];
    const from = fields[index++];
    const file = status === 'R' ? fields[index++] : from;

    result.set(file, { status, from, base });
  }

  return result;
}

// Returns a test telling whether a line of a changed file was added.
function addedLines(file, { from, base }) {
  const paths = [...new Set([from, file])].map((path) => `:(literal)${path}`);
  const diff = git(['diff', '--cached', '-U0', '-M', '--no-ext-diff', '--no-textconv', ...base, '--', ...paths]);

  const ranges = [...diff.matchAll(HUNK)].map(([, start, count = '1']) => [Number(start), Number(count)]);

  return (line) => ranges.some(([start, count]) => line >= start && line < start + count);
}

// Returns the place of every secret in the index, marked as new or not. Only the
// place is returned: printing the line would copy the secret to logs.
function secrets() {
  const patterns = SECRETS.flatMap((pattern) => ['-e', pattern]);
  const output = git(['grep', '--cached', '-I', '-n', '-z', '-E', ...patterns]);

  const matches = output
    .split('\n')
    .filter(Boolean)
    .map((match) => match.split('\0'));
  if (!matches.length) return [];

  const changed = changes();
  const tests = new Map();

  return matches.map(([file, line]) => {
    const change = changed?.get(file);
    if (change && !tests.has(file)) tests.set(file, addedLines(file, change));

    // Without a usable base, everything counts as new.
    const isNew = !changed || Boolean(tests.get(file)?.(Number(line)));

    return { place: `${file}:${line}`, isNew };
  });
}

// Tells whether a path names an environment file that may hold values.
function isEnvFile(path) {
  const name = basename(path);

  return (name === '.env' || name.startsWith('.env.')) && !ENV_EXAMPLE.test(name);
}

// Returns every environment file in the index, marked as new or not.
function envFiles() {
  const files = git(['ls-files', '--cached', '-z']).split('\0').filter(isEnvFile);
  if (!files.length) return [];

  const changed = changes();

  return files.map((file) => {
    const change = changed?.get(file);
    const added = change?.status === 'A' || (change?.status === 'R' && !isEnvFile(change.from));

    return { file, isNew: !changed || added };
  });
}

// The commit adds no secret.
function newSecrets() {
  return secrets()
    .filter(({ isNew }) => isNew)
    .map(({ place }) => `${place} looks like a secret: remove it and revoke it`);
}

// The commit adds no environment file: they hold local secrets.
function newEnvFiles() {
  return envFiles()
    .filter(({ isNew }) => isNew)
    .map(({ file }) => `${file} must not be committed: remove it from Git and add it to .gitignore`);
}

// The repository holds no secret from before.
function existingSecrets() {
  return secrets()
    .filter(({ isNew }) => !isNew)
    .map(({ place }) => `${place} already holds what looks like a secret: revoke it and remove it`);
}

// The repository holds no environment file from before.
function existingEnvFiles() {
  return envFiles()
    .filter(({ isNew }) => !isNew)
    .map(({ file }) => `${file} is tracked by Git: run git rm --cached on it and add it to .gitignore`);
}

export const blocking = [newSecrets, newEnvFiles];

export default [existingSecrets, existingEnvFiles];
