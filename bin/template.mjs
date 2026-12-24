// What the CLI copies, shared with the package check so the two cannot drift.
// Paths are relative to the root of this repository.

import { ours } from '../.scaiffold/scripts/lib/tools.mjs';

// The README stays here; it documents the scaffold rather than the project using it.
export const TEMPLATE = [
  'AGENTS.md',
  '.scaiffold/package.json',
  '.scaiffold/package-lock.json',
  '.scaiffold/scripts',
  '.scaiffold/config',
  '.scaiffold/hooks/pre-commit',
  '.scaiffold/context/ARCHITECTURE.md',
  '.scaiffold/context/RULES.md',
];

// Copied only when the project has no config of its own.
export const OPENSPEC_CONFIG = 'openspec/config.yaml';

// The workflow of installed projects, and where it goes. This repository has its
// own workflows, so the template is kept apart from them.
export const CI_TEMPLATE = '.scaiffold/templates/ci.yml';
export const CI_WORKFLOW = '.github/workflows/scaiffold.yml';

// Returns the paths of our skills. The others in that folder belong to OpenSpec.
export function skillsIn(root) {
  const names = ours(`${root}/.scaiffold/skills`);

  return names.map((name) => `.scaiffold/skills/${name}`);
}
