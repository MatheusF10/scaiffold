// Prepares a clone for the AI tool in use. Run from the repository root:
//   node .scaiffold/scripts/cli/setup.mjs [claude|codex|copilot]
// It copies our skills and agents to where the tool looks for them and enables
// the Git hook. Tools can be used together: naming one adds it and leaves the
// others in place. Run it without a name after skills or agents change, to
// update every tool already set up.
//
// The sources in .scaiffold/ are the only files to edit. Generated copies are
// ignored by Git. The supported tools are in lib/tools.mjs.

import { execFileSync, execSync, spawnSync } from 'node:child_process';
import { chmodSync, cpSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path/posix';
import { ROOT } from '../lib/files.mjs';
import { HOOKS, installedTools, OPENSPEC, ours, TOOLS } from '../lib/tools.mjs';

// Replaces our copies for one tool. Removing first also drops copies of skills
// or agents that no longer have a source.
function installCopies(tool) {
  for (const [kind, target] of Object.entries(TOOLS[tool])) {
    const source = join('.scaiffold', kind);

    for (const name of ours(target)) {
      rmSync(join(target, name), { recursive: true });
    }

    mkdirSync(target, { recursive: true });

    for (const name of ours(source)) {
      cpSync(join(source, name), join(target, name), { recursive: true });
    }
  }
}

// Enables our Git hook, unless the project already uses another hooks folder
// (Husky, for example): that one is kept and the user decides how to combine them.
function enableHook() {
  // Git on Linux and macOS skips a hook that is not executable, and a commit
  // made on Windows does not record that bit.
  chmodSync(join(HOOKS, 'pre-commit'), 0o755);

  const { stdout } = spawnSync('git', ['config', 'core.hooksPath'], { encoding: 'utf8' });
  const current = stdout.trim();

  if (current && current !== HOOKS) {
    console.warn(`warning: hooks folder is ${current}, call ${HOOKS}/pre-commit from there`);
    return;
  }

  execFileSync('git', ['config', 'core.hooksPath', HOOKS]);
}

// Installs what .scaiffold/package.json lists. Always run: a fresh clone has
// nothing installed, and a pull may have changed a version. The lockfile keeps
// the versions, and npm does nothing when everything is up to date.
function installDependencies() {
  execSync('npm install --no-audit --no-fund', { cwd: '.scaiffold', stdio: 'inherit' });

  // Usage data off for every use of the CLI on this machine, not only in the hook.
  execSync(`${OPENSPEC} config set telemetry.enabled false`, { stdio: 'ignore' });
}

const tool = process.argv[2];

if (tool && !Object.hasOwn(TOOLS, tool)) {
  console.error(`usage: node .scaiffold/scripts/cli/setup.mjs [${Object.keys(TOOLS).join('|')}]`);
  process.exit(1);
}

process.chdir(ROOT);

const tools = tool ? [tool] : installedTools();

if (!tools.length) {
  console.error(`no tool set up yet, name one: ${Object.keys(TOOLS).join(', ')}`);
  process.exit(1);
}

tools.forEach(installCopies);
enableHook();
installDependencies();

console.log(`ready for ${tools.join(', ')}`);
