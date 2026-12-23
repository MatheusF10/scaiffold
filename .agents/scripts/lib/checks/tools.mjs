// Rules about our skills and agents and their copies in the tool folders.

import { existsSync } from 'node:fs';
import { basename, join } from 'node:path/posix';
import { filesIn, list, read } from '../files.mjs';
import { ours, PREFIX, TOOLS } from '../tools.mjs';

// Names and content of everything under a path, or null when it does not exist.
const content = (root) => (existsSync(root)
  ? filesIn(root).sort().map((file) => file.slice(root.length) + read(file)).join()
  : null);

// Generated copies match their source in .agents/.
// Catches an edited copy and a copy left behind after a pull. Tools that were
// never set up have no copies and are skipped.
function outdatedCopies() {
  return Object.entries(TOOLS).flatMap(([tool, folders]) => {
    if (!Object.values(folders).some((folder) => ours(folder).length)) return [];
    return Object.entries(folders).flatMap(([kind, target]) =>
      [...new Set([...ours(join('.agents', kind)), ...ours(target)])]
        .filter((name) => content(join('.agents', kind, name)) !== content(join(target, name)))
        .map((name) => `${join(target, name)} is out of date, edit .agents/ and run: node .agents/scripts/setup.mjs ${tool}`));
  });
}

// Every agent can be installed and used by the tool. Without the prefix
// setup.mjs would silently leave it out.
function invalidAgents() {
  return list('.agents/agents').flatMap((path) => {
    const name = basename(path, '.md');
    const header = read(path).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    const valid = path.endsWith('.md') && name.startsWith(PREFIX)
      && header.split('\n').includes(`name: ${name}`) && /^description: \S/m.test(header);
    return valid ? [] : [`${path} must be named ${PREFIX}<role>.md and have a matching "name" and a "description"`];
  });
}

export default [outdatedCopies, invalidAgents];
