// The AI tools we support and which entries in their folders are ours. To
// support another tool, add it to TOOLS and to .gitignore.

import { basename } from 'node:path/posix';
import { list } from './files.mjs';

// Where each tool looks for skills and agents.
export const TOOLS = {
  claude: { skills: '.claude/skills', agents: '.claude/agents' },
};

// Only names with this prefix are ours. Everything else in a tool folder
// (the OpenSpec skills, personal files) is never touched.
export const PREFIX = 'scaiffold-';

// Returns our entries in a folder, or nothing when the folder does not exist.
export const ours = (folder) => list(folder).map((path) => basename(path)).filter((name) => name.startsWith(PREFIX));
