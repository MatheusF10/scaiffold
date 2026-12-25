// Generates this repository's own scaffold from the built runtime code:
//   npm run dev -- [claude|codex|copilot]   generate and set up a tool
//   node scripts/dev.mjs --check            report copies that differ
// The generated files are ignored by Git. What the project owns in .scaiffold/
// (context, agents, commands.sh, commit-msg) is never touched.

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RUNTIME, skillsIn } from '../src/tool/cli/template.mjs';
import { filesIn, isTestFile, read } from '../src/utils/files.mjs';
import { withBuild } from './build.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TARGET = '.scaiffold';

// Returns every generated path, inside the built runtime and .scaiffold/ alike.
// Skills are taken from both sides, so that a copy without a source is found.
function generatedPaths(runtime) {
  return [...RUNTIME, ...new Set([...skillsIn(runtime), ...skillsIn(TARGET)])];
}

// Replaces the generated files. Removing first also drops the copies whose
// source is gone. The paths are fixed or carry our prefix, never taken from input.
function generate(runtime) {
  for (const path of generatedPaths(runtime)) {
    const source = join(runtime, path);
    const target = join(TARGET, path);

    rmSync(target, { recursive: true, force: true });
    if (!existsSync(source)) continue;

    mkdirSync(dirname(target), { recursive: true });
    cpSync(source, target, { recursive: true, filter: (file) => !isTestFile(file) });
  }
}

// Returns the files under a path, relative to their side and without tests.
function filesOf(side, path) {
  const full = join(side, path);
  if (!existsSync(full)) return [];

  // filesIn expects "/" as the separator.
  const files = statSync(full).isDirectory() ? filesIn(full.replaceAll('\\', '/')) : [full];

  return files.filter((file) => !isTestFile(file)).map((file) => relative(side, file).replaceAll('\\', '/'));
}

// Returns the generated files that differ from their source, including those
// missing on either side.
function outdatedCopies(runtime) {
  const files = generatedPaths(runtime).flatMap((path) => [...filesOf(runtime, path), ...filesOf(TARGET, path)]);

  return [...new Set(files)]
    .filter((file) => {
      const source = join(runtime, file);
      const target = join(TARGET, file);

      return !existsSync(source) || !existsSync(target) || read(source) !== read(target);
    })
    .map((file) => `${TARGET}/${file}`);
}

// Runs an action on the runtime code of a fresh build.
function withRuntime(use) {
  return withBuild(ROOT, (folder) => use(`${folder}/tool/runtime`));
}

// Reports the outdated copies and fails, or generates and sets up the tool.
function main(args) {
  process.chdir(ROOT);

  if (args.includes('--check')) {
    const outdated = withRuntime(outdatedCopies);
    for (const file of outdated) console.error(`${file} differs from src/: run npm run dev`);
    process.exitCode = outdated.length ? 1 : 0;
    return;
  }

  withRuntime(generate);

  // setup.mjs validates the tool name, copies the skills and enables the hook.
  execFileSync(process.execPath, [`${TARGET}/scripts/cli/setup.mjs`, ...args], { stdio: 'inherit' });
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
