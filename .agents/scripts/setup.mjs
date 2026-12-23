// Prepares a clone for the AI tool in use. Run from the repository root:
//   node .agents/scripts/setup.mjs claude
// It copies our skills and agents to where the tool looks for them and enables
// the Git hook. Run it again after they change.
//
// The sources in .agents/ are the only files to edit. The copies are
// ignored by Git. The supported tools are in lib/tools.mjs.

import { execFileSync, execSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path/posix';
import { ROOT } from './lib/files.mjs';
import { ours, TOOLS } from './lib/tools.mjs';

// Replaces our copies for one tool. Removing first also drops copies of
// skills or agents that no longer have a source.
function install(tool) {
  for (const [kind, target] of Object.entries(TOOLS[tool])) {
    for (const name of ours(target)) rmSync(join(target, name), { recursive: true });
    mkdirSync(target, { recursive: true });
    for (const name of ours(join('.agents', kind))) {
      cpSync(join('.agents', kind, name), join(target, name), { recursive: true });
    }
  }
}

// Enables our Git hook, unless the project already uses another hooks folder
// (Husky, for example): that one is kept and the user decides how to combine them.
function enableHook() {
  const current = spawnSync('git', ['config', 'core.hooksPath'], { encoding: 'utf8' }).stdout.trim();
  if (current && current !== '.agents/hooks') {
    console.warn(`warning: hooks folder is ${current}, call .agents/hooks/pre-commit from there`);
    return;
  }
  execFileSync('git', ['config', 'core.hooksPath', '.agents/hooks']);
}

const tool = process.argv[2];
if (!Object.hasOwn(TOOLS, tool)) {
  console.error(`usage: node .agents/scripts/setup.mjs <${Object.keys(TOOLS).join('|')}>`);
  process.exit(1);
}
process.chdir(ROOT);
install(tool);
enableHook();
// Always run: a fresh clone has nothing installed, and a pull may have changed
// the version. npm does nothing when everything is up to date.
execSync('npm install --no-audit --no-fund', { cwd: '.agents', stdio: 'inherit' });
// Usage data off for every use of the CLI on this machine, not only in the hook.
execSync('node .agents/node_modules/@fission-ai/openspec/bin/openspec.js config set telemetry.enabled false', { stdio: 'ignore' });
console.log(`ready for ${tool}`);
