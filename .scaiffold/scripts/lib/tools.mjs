// The AI tools we support and where we generate their copies. AGENTS.md is the
// instruction entry point shared by every tool. To support another tool, add it
// here and to the generated entries in .gitignore.

import { basename } from 'node:path/posix';
import { list } from './files.mjs';

// Where each tool looks for skills and agents.
export const TOOLS = {
  claude: { skills: '.claude/skills', agents: '.claude/agents' },
  // Codex only reads skills from .agents/skills, so its copies go there.
  codex: { skills: '.agents/skills' },
  copilot: { skills: '.github/skills', agents: '.github/agents' },
};

// Folder of our Git hooks.
export const HOOKS = '.scaiffold/hooks';

// How to call the OpenSpec CLI installed for us, from the project root.
export const OPENSPEC = 'node .scaiffold/scripts/cli/openspec.mjs';

// Only names with this prefix are ours. Everything else in a tool folder
// (the OpenSpec skills, personal files) is never touched.
export const PREFIX = 'scaiffold-';

// Returns the names of our entries in a folder, or nothing when the folder does
// not exist.
export function ours(folder) {
  const names = list(folder).map((path) => basename(path));

  return names.filter((name) => name.startsWith(PREFIX));
}

// The tools set up in this clone: those holding at least one copy of ours.
export function installedTools() {
  return Object.keys(TOOLS).filter((tool) => Object.values(TOOLS[tool]).some((folder) => ours(folder).length));
}
