#!/usr/bin/env node
// Installs the scaffold in the current folder:
//   npx scaiffold --claude | --codex | --copilot [--ci]
// With --ci, the commit checks also run on GitHub.
//
// Existing files are never overwritten, so it is safe to run in a project that
// already has code.

import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { read } from '../../utils/files.mjs';
import { OPENSPEC, TOOLS } from '../../utils/tools.mjs';
import { addWorkflow, copyTemplate, OPENSPEC_CONFIG } from './template.mjs';

// The folder holding tool/ and template/: dist/ in the package.
const SOURCE = join(dirname(fileURLToPath(import.meta.url)), '../..');

// Our OpenSpec config, among the blank files.
const OPENSPEC_SOURCE = join(SOURCE, 'template', OPENSPEC_CONFIG);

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

  if (!tool) fail(`usage: npx scaiffold ${names.map((name) => `--${name}`).join(' | ')} [--ci]`);

  return tool;
}

// The hook needs a repository: creates one when the folder has none.
function ensureRepository() {
  if (!succeeds('git --version')) fail('Git is required.');
  if (!succeeds('git rev-parse --git-dir')) execFileSync('git', ['init', '-q']);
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

// Writes the block of AGENTS.md, keeping the text the project already has there.
function renderAgents() {
  const { status } = spawnSync(process.execPath, ['.scaiffold/scripts/cli/context.mjs', 'render'], {
    stdio: 'inherit',
  });

  if (status !== 0) fail('AGENTS.md was not written: fix what is reported above and run this command again.');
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

  if (!hadConfig) cpSync(OPENSPEC_SOURCE, OPENSPEC_CONFIG);
}

// Lists the files of the project that were not replaced by ours.
function reportKeptFiles(kept) {
  const files = [...kept];

  // Only worth mentioning when their config differs from ours.
  if (read(OPENSPEC_CONFIG) !== read(OPENSPEC_SOURCE)) files.push(OPENSPEC_CONFIG);

  for (const file of files) {
    console.log(`kept your ${file}, compare it with the scaffold's`);
  }
}

// Both checks run before anything is written.
const tool = selectedTool();
ensureRepository();

const kept = [...copyTemplate(SOURCE), ...addWorkflow(SOURCE, process.argv.includes('--ci'))];
addGitLines();
renderAgents();

installDependencies();
initializeOpenSpec();

// Copies skills and agents to the tool and enables the hook.
execFileSync('node', ['.scaiffold/scripts/cli/setup.mjs', tool], { stdio: 'inherit' });

reportKeptFiles(kept);
console.log('New project? Run /scaiffold-setup in your AI tool.');
