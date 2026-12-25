// What the CLI copies, shared with the self-install and the package check so
// they cannot drift. Installed paths are relative to the project's root; source
// paths are relative to the folder holding cli/, runtime/ and template/, which
// is src/ here and dist/ in the package.

import { cpSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { isTestFile, read } from '../runtime/scripts/lib/files.mjs';
import { ours } from '../runtime/scripts/lib/tools.mjs';

// The tool-owned files: runtime/<path> goes to .scaiffold/<path>. Skills are
// listed by skillsIn, because a project may have skills of its own there.
export const RUNTIME = ['package.json', 'package-lock.json', 'scripts', 'config', 'hooks/pre-commit'];

// The files a project starts from and then owns: template/<path> goes to <path>.
export const TEMPLATE = [
  'AGENTS.md',
  '.scaiffold/hooks/commands.sh',
  '.scaiffold/context/ARCHITECTURE.md',
  '.scaiffold/context/RULES.md',
];

// Copied only when the project has no config of its own.
export const OPENSPEC_CONFIG = 'openspec/config.yaml';

// The workflow that --ci installs, and where it goes. This repository has its
// own workflows, so the template is kept apart from them.
export const CI_TEMPLATE = 'cli/ci.yml';
export const CI_WORKFLOW = '.github/workflows/scaiffold.yml';

// Returns the paths of our skills, inside runtime/ or inside .scaiffold/.
export function skillsIn(folder) {
  return ours(`${folder}/skills`).map((name) => `skills/${name}`);
}

// Returns where each file or folder of the scaffold comes from and goes to.
function installedItems(root) {
  const runtime = [...RUNTIME, ...skillsIn(`${root}/runtime`)];

  return [
    ...runtime.map((path) => [`runtime/${path}`, `.scaiffold/${path}`]),
    ...TEMPLATE.map((path) => [`template/${path}`, path]),
  ];
}

// Copies the scaffold into the project in the current folder. A file that is
// already there is never written: returns those that differ from ours.
export function copyTemplate(root) {
  const kept = [];

  // read() ignores CRLF, which Git may add on checkout.
  const shouldCopy = (from, to) => {
    if (isTestFile(from)) return false;

    if (!statSync(from).isFile() || !existsSync(to)) return true;

    if (read(from) !== read(to)) kept.push(to);
    return false;
  };

  for (const [from, to] of installedItems(root)) {
    mkdirSync(dirname(to), { recursive: true });
    cpSync(join(root, from), to, { recursive: true, filter: shouldCopy });
  }

  return kept;
}

// Adds the workflow that repeats the commit checks on GitHub to the project in
// the current folder, when it was asked for. Returns its path when the project
// has a different one.
export function addWorkflow(root, wanted) {
  if (!wanted) return [];

  const source = join(root, CI_TEMPLATE);

  if (existsSync(CI_WORKFLOW)) return read(CI_WORKFLOW) === read(source) ? [] : [CI_WORKFLOW];

  mkdirSync(dirname(CI_WORKFLOW), { recursive: true });
  cpSync(source, CI_WORKFLOW);
  return [];
}
