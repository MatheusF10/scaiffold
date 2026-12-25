// What the CLI copies, shared with the package check so the two cannot drift.
// Paths are relative to the root of this repository.

import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { read } from '../.scaiffold/scripts/lib/files.mjs';
import { ours } from '../.scaiffold/scripts/lib/tools.mjs';

// The README stays here; it documents the scaffold rather than the project using it.
export const TEMPLATE = [
  'AGENTS.md',
  '.scaiffold/package.json',
  '.scaiffold/package-lock.json',
  '.scaiffold/scripts',
  '.scaiffold/config',
  '.scaiffold/hooks/pre-commit',
  '.scaiffold/hooks/commands.sh',
  '.scaiffold/context/ARCHITECTURE.md',
  '.scaiffold/context/RULES.md',
];

// Copied only when the project has no config of its own.
export const OPENSPEC_CONFIG = 'openspec/config.yaml';

// The workflow that --ci installs, and where it goes. This repository has its
// own workflows, so the template is kept apart from them.
export const CI_TEMPLATE = 'bin/ci.yml';
export const CI_WORKFLOW = '.github/workflows/scaiffold.yml';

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

// Returns the paths of our skills. The others in that folder belong to OpenSpec.
export function skillsIn(root) {
  const names = ours(`${root}/.scaiffold/skills`);

  return names.map((name) => `.scaiffold/skills/${name}`);
}
