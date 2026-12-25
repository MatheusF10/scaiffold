// Rules about our skills and agents and their copies in the tool folders.

import { existsSync } from 'node:fs';
import { basename, join } from 'node:path/posix';
import { filesIn, list, read } from '../../lib/files.mjs';
import { installedTools, ours, PREFIX, TOOLS } from '../../lib/tools.mjs';

// The block between the "---" lines at the top of a Markdown file.
const FRONT_MATTER = /^---\n([\s\S]*?)\n---/;

// Returns the names and content of everything under a path as one text, so that
// two trees can be compared. Returns null when the path does not exist.
function snapshot(root) {
  if (!existsSync(root)) return null;

  return filesIn(root)
    .sort()
    .map((file) => file.slice(root.length) + read(file))
    .join();
}

// Returns the copies in one target folder that differ from their source,
// including copies without a source and sources without a copy.
function outdatedIn(source, target) {
  const names = new Set([...ours(source), ...ours(target)]);

  return [...names]
    .filter((name) => snapshot(join(source, name)) !== snapshot(join(target, name)))
    .map((name) => join(target, name));
}

// Generated copies match their source in .scaiffold/.
// Catches an edited copy and a copy left behind after a pull. Tools that were
// never set up have no copies and are skipped.
function outdatedCopies() {
  return installedTools().flatMap((tool) =>
    Object.entries(TOOLS[tool])
      .flatMap(([kind, target]) => outdatedIn(join('.scaiffold', kind), target))
      .map((copy) => `${copy} is out of date, edit .scaiffold/ and run: node .scaiffold/scripts/cli/setup.mjs ${tool}`),
  );
}

// An agent needs our prefix, a "name" equal to its file name and a "description".
function isValidAgent(path) {
  const name = basename(path, '.md');
  const header = read(path).match(FRONT_MATTER)?.[1] ?? '';

  return (
    path.endsWith('.md') &&
    name.startsWith(PREFIX) &&
    header.split('\n').includes(`name: ${name}`) &&
    /^description: \S/m.test(header)
  );
}

// Every agent can be installed and used by the tool. Without the prefix
// setup.mjs would silently leave it out.
function invalidAgents() {
  return list('.scaiffold/agents')
    .filter((path) => !isValidAgent(path))
    .map((path) => `${path} must be named ${PREFIX}<role>.md and have a matching "name" and a "description"`);
}

export default [outdatedCopies, invalidAgents];
