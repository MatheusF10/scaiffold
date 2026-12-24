#!/usr/bin/env node
// Installs the scaffold in the current folder:
//   npx scaiffold --claude | --codex | --copilot
//
// Existing files are never overwritten, so it is safe to run in a project that
// already has code. The files of this repository are the template.

import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { read } from '../.scaiffold/scripts/lib/files.mjs';
import { OPENSPEC, TOOLS } from '../.scaiffold/scripts/lib/tools.mjs';
import { CI_TEMPLATE, CI_WORKFLOW, OPENSPEC_CONFIG, skillsIn, TEMPLATE } from './template.mjs';

// Root of the installed package, where the template files are.
const SOURCE = join(dirname(fileURLToPath(import.meta.url)), '..');

// Lines the project needs in its Git files. Written here, not copied, because
// npm leaves .gitignore out of packages and the project may have its own.
const GIT_LINES = {
  '.gitignore': [
    '.scaiffold/node_modules/',
    '.claude/skills/scaiffold-*/',
    '.claude/agents/scaiffold-*.md',
    '.github/skills/scaiffold-*/',
    '.github/agents/scaiffold-*.md',
    '.agents/skills/scaiffold-*/',
  ],
  '.gitattributes': [
    '.scaiffold/hooks/* text eol=lf',
    '.scaiffold/**/*.mjs text eol=lf',
    '.scaiffold/**/*.md text eol=lf',
  ],
};

// Added to an AGENTS.md the project already had. Without it the agent would
// not find the context, and check.mjs would reject every commit.
const POINTERS = {
  'AGENTS.md': {
    marker: '.scaiffold/context/',
    text: `## scaiffold

Project knowledge is in \`.scaiffold/context/\`: \`ARCHITECTURE.md\` (details in \`architecture/\`) and \`RULES.md\` (details in \`rules/\`). Read what the task needs.
`,
  },
};

// Prints the message and stops with an error.
function fail(message) {
  console.error(message);
  process.exit(1);
}

// Runs a command line in a shell, with the usage data of the tools turned off.
// The command is always one written in this file, never built from user input.
function run(command, options = {}) {
  const env = { ...process.env, OPENSPEC_TELEMETRY: '0', DO_NOT_TRACK: '1' };

  return spawnSync(command, { shell: true, env, ...options });
}

// Tells whether a command ends without error, hiding its output.
function succeeds(command) {
  return run(command, { stdio: 'ignore' }).status === 0;
}

// Returns the tool chosen on the command line, or stops with the usage.
function selectedTool() {
  const names = Object.keys(TOOLS);
  const tool = names.find((name) => process.argv.includes(`--${name}`));

  if (!tool) fail(`usage: npx scaiffold ${names.map((name) => `--${name}`).join(' | ')}`);

  return tool;
}

// The hook needs a repository: creates one when the folder has none.
function ensureRepository() {
  if (!succeeds('git --version')) fail('Git is required.');
  if (!succeeds('git rev-parse --git-dir')) execFileSync('git', ['init', '-q']);
}

// Copies the template and returns the files of the project that were kept
// because they differ from ours.
function copyTemplate() {
  const kept = [];

  // A file that is already there is never written, only reported when it differs.
  // read() ignores CRLF, which Git may add on checkout.
  const shouldCopy = (from, to) => {
    if (!statSync(from).isFile() || !existsSync(to)) return true;

    if (read(from) !== read(to)) kept.push(to);
    return false;
  };

  for (const item of [...TEMPLATE, ...skillsIn(SOURCE)]) {
    mkdirSync(dirname(item), { recursive: true });
    cpSync(join(SOURCE, item), item, { recursive: true, filter: shouldCopy });
  }

  return kept;
}

// Appends to each Git file the lines it does not have yet.
function addGitLines() {
  for (const [file, lines] of Object.entries(GIT_LINES)) {
    const current = existsSync(file) ? read(file) : '';

    // Whole lines are compared: a commented line must not count as present.
    const present = current.split('\n');
    const missing = lines.filter((line) => !present.includes(line));
    if (!missing.length) continue;

    const separator = current && !current.endsWith('\n') ? '\n' : '';
    appendFileSync(file, `${separator}${missing.join('\n')}\n`);
  }
}

// Adds our pointer to the files the project already had and that lack it.
function addPointers() {
  for (const [file, { marker, text }] of Object.entries(POINTERS)) {
    if (read(file).includes(marker)) continue;

    appendFileSync(file, `\n${text}`);
    console.log(`added a pointer to the scaffold at the end of your ${file}`);
  }
}

// Installs the tools listed in .scaiffold/package.json, leaving the root alone.
function installDependencies() {
  const { status } = run('npm install', { cwd: '.scaiffold', stdio: 'inherit' });

  if (status !== 0) fail('npm install failed in .scaiffold/: fix what npm reports above and run this command again.');
}

// OpenSpec creates its folders, without skills of its own: ours drive its CLI.
// Our config goes on top only when the project did not have one.
function initializeOpenSpec() {
  const hadConfig = existsSync(OPENSPEC_CONFIG);

  if (!succeeds(`${OPENSPEC} init --tools none --no-animation`)) {
    fail('openspec init failed, run it by hand to see why.');
  }

  if (!hadConfig) cpSync(join(SOURCE, OPENSPEC_CONFIG), OPENSPEC_CONFIG);
}

// Adds the workflow that repeats the commit checks on GitHub. Returns its path
// when the project has a different one.
function addWorkflow() {
  const source = join(SOURCE, CI_TEMPLATE);

  if (existsSync(CI_WORKFLOW)) return read(CI_WORKFLOW) === read(source) ? [] : [CI_WORKFLOW];

  mkdirSync(dirname(CI_WORKFLOW), { recursive: true });
  cpSync(source, CI_WORKFLOW);
  return [];
}

// Lists the files of the project that were not replaced by ours.
function reportKeptFiles(kept) {
  const files = [...kept];

  // Only worth mentioning when their config differs from ours.
  if (read(OPENSPEC_CONFIG) !== read(join(SOURCE, OPENSPEC_CONFIG))) files.push(OPENSPEC_CONFIG);

  // Files with a pointer were already reported when the pointer was added.
  for (const file of files.filter((path) => !(path in POINTERS))) {
    console.log(`kept your ${file}, compare it with the scaffold's`);
  }
}

// Both checks run before anything is written.
const tool = selectedTool();
ensureRepository();

const kept = [...copyTemplate(), ...addWorkflow()];
addGitLines();
addPointers();

installDependencies();
initializeOpenSpec();

// Copies skills and agents to the tool and enables the hook.
execFileSync('node', ['.scaiffold/scripts/setup.mjs', tool], { stdio: 'inherit' });

reportKeptFiles(kept);
console.log('New project? Run /scaiffold-setup in your AI tool.');
