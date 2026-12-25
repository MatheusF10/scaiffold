// Generates this repository's own scaffold from src/runtime/:
//   npm run dev -- [claude|codex|copilot]   generate and set up a tool
//   node scripts/dev.mjs --check            report copies that differ
// The generated files are ignored by Git. What the project owns in .scaiffold/
// (context, agents, commands.sh, commit-msg) is never touched.

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RUNTIME, skillsIn } from '../src/cli/template.mjs';
import { filesIn, isTestFile, read } from '../src/runtime/scripts/lib/files.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SOURCE = 'src/runtime';
const TARGET = '.scaiffold';

// Returns every generated path, inside runtime/ and .scaiffold/ alike. Skills
// are taken from both sides, so that a copy without a source is found.
function generatedPaths() {
  return [...RUNTIME, ...new Set([...skillsIn(SOURCE), ...skillsIn(TARGET)])];
}

// Replaces the generated files. Removing first also drops the copies whose
// source is gone. The paths are fixed or carry our prefix, never taken from input.
function generate() {
  for (const path of generatedPaths()) {
    const source = join(SOURCE, path);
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
function outdatedCopies() {
  const files = generatedPaths().flatMap((path) => [...filesOf(SOURCE, path), ...filesOf(TARGET, path)]);

  return [...new Set(files)]
    .filter((file) => {
      const source = join(SOURCE, file);
      const target = join(TARGET, file);

      return !existsSync(source) || !existsSync(target) || read(source) !== read(target);
    })
    .map((file) => `${TARGET}/${file}`);
}

// Reports the outdated copies and fails, or generates and sets up the tool.
function main(args) {
  process.chdir(ROOT);

  if (args.includes('--check')) {
    const outdated = outdatedCopies();
    for (const file of outdated) console.error(`${file} differs from ${SOURCE}/: run npm run dev`);
    process.exitCode = outdated.length ? 1 : 0;
    return;
  }

  generate();

  // setup.mjs validates the tool name, copies the skills and enables the hook.
  execFileSync(process.execPath, [`${TARGET}/scripts/cli/setup.mjs`, ...args], { stdio: 'inherit' });
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
