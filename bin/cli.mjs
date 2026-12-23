#!/usr/bin/env node
// Installs the scaffold in the current folder:
//   npx scaiffold --claude
//
// Existing files are never overwritten, so it is safe to run in a project that
// already has code. The files of this repository are the template.

import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ours, TOOLS } from '../.agents/scripts/lib/tools.mjs';

// What is copied into the project. The README stays here; it documents the
// scaffold rather than the project using it.
const TEMPLATE = [
  'AGENTS.md',
  'CLAUDE.md',
  '.agents/package.json',
  '.agents/scripts',
  '.agents/config',
  '.agents/hooks',
  '.agents/context/ARCHITECTURE.md',
  '.agents/context/RULES.md',
];

// Lines the project needs in its Git files. Written here, not copied, because
// npm leaves .gitignore out of packages and the project may have its own.
const GIT_LINES = {
  '.gitignore': ['.agents/node_modules/', '.claude/skills/scaiffold-*/', '.claude/agents/scaiffold-*.md'],
  '.gitattributes': ['.agents/hooks/* text eol=lf', '.agents/**/*.mjs text eol=lf', '.agents/**/*.md text eol=lf'],
};

// Added to an AGENTS.md or CLAUDE.md the project already had. Without it the
// agent would not find the context, and check.mjs would reject every commit.
const POINTERS = {
  'AGENTS.md': {
    marker: '.agents/context/',
    text: `## scaiffold

Project knowledge is in \`.agents/context/\`: \`ARCHITECTURE.md\` (details in \`architecture/\`) and \`RULES.md\` (details in \`rules/\`). Read what the task needs.
`,
  },
  'CLAUDE.md': { marker: '@AGENTS.md', text: '@AGENTS.md\n' },
};

const source = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env, OPENSPEC_TELEMETRY: '0', DO_NOT_TRACK: '1' };
const run = (command, options = {}) => spawnSync(command, { shell: true, env, ...options });

// Git may check files out with CRLF, which is not a change made by the project.
const text = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

function fail(message) {
  console.error(message);
  process.exit(1);
}

// Fail before writing anything when something is missing.
const tool = Object.keys(TOOLS).find((name) => process.argv.includes(`--${name}`));
if (!tool) fail(`usage: npx scaiffold ${Object.keys(TOOLS).map((name) => `--${name}`).join(' | ')}`);
if (run('git --version', { stdio: 'ignore' }).status !== 0) fail('Git is required.');

if (run('git rev-parse --git-dir', { stdio: 'ignore' }).status !== 0) execFileSync('git', ['init', '-q']);


// Of the skills, only ours: the others in that folder belong to OpenSpec.
const skills = ours(join(source, '.agents/skills')).map((name) => `.agents/skills/${name}`);

const kept = [];
for (const item of [...TEMPLATE, ...skills]) {
  mkdirSync(dirname(item), { recursive: true });
  cpSync(join(source, item), item, {
    recursive: true,
    // Returning false skips a file that is already there, and remembers it.
    filter: (from, to) => {
      // A file that is already there is never written, only reported when it differs.
      if (!statSync(from).isFile() || !existsSync(to)) return true;
      if (text(from) !== text(to)) kept.push(to);
      return false;
    },
  });
}

for (const [file, lines] of Object.entries(GIT_LINES)) {
  const current = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const missing = lines.filter((line) => !current.includes(line));
  if (missing.length) appendFileSync(file, `${current && !current.endsWith('\n') ? '\n' : ''}${missing.join('\n')}\n`);
}

for (const [file, { marker, text }] of Object.entries(POINTERS)) {
  if (readFileSync(file, 'utf8').includes(marker)) continue;
  appendFileSync(file, `\n${text}`);
  console.log(`added a pointer to the scaffold at the end of your ${file}`);
}

// Installs the tools listed in .agents/package.json, leaving the root alone.
if (run('npm install', { cwd: '.agents', stdio: 'inherit' }).status !== 0) fail('npm install failed.');

// OpenSpec creates its folders, without skills of its own: ours drive its CLI.
// Our config goes on top only when the project did not have one.
const hadConfig = existsSync('openspec/config.yaml');
const init = run('node .agents/node_modules/@fission-ai/openspec/bin/openspec.js init --tools none --no-animation', { stdio: 'ignore' });
if (init.status !== 0) fail('openspec init failed, run it by hand to see why.');
if (!hadConfig) cpSync(join(source, 'openspec/config.yaml'), 'openspec/config.yaml');

// Copies skills and agents to the tool and enables the hook.
execFileSync('node', ['.agents/scripts/setup.mjs', tool], { stdio: 'inherit' });

// Only worth mentioning when their config differs from ours.
if (text('openspec/config.yaml') !== text(join(source, 'openspec/config.yaml'))) kept.push('openspec/config.yaml');
for (const file of kept.filter((path) => !(path in POINTERS))) console.log(`kept your ${file}, compare it with the scaffold's`);
console.log('New project? Run /scaiffold-setup in your AI tool.');
