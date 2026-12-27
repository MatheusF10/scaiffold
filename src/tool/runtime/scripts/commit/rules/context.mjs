// Rules about the project knowledge and the documentation that points to it.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { basename } from 'node:path/posix';
import { AGENTS, importsAgents, isRendered, loadProject } from '../../lib/context.mjs';
import { config, read } from '../../lib/files.mjs';

// Documents that write paths out in full and can therefore go stale.
const DOCS_WITH_PATHS = ['AGENTS.md', 'README.md', 'openspec/config.yaml'];

// A path inside .scaiffold/. Patterns with "*" do not match.
const SCAIFFOLD_PATH = /\.scaiffold\/[\w./-]*[\w/](?![-\w*])/g;

// Folders that may be mentioned before they hold anything.
const OPTIONAL_FOLDERS = ['.scaiffold/agents'];

// Instructions of Claude Code. When one exists it is read instead of AGENTS.md.
const CLAUDE_FILES = ['CLAUDE.md', 'CLAUDE.local.md', '.claude/CLAUDE.md'];

// The block of AGENTS.md is what its sources render.
function outdatedBlock() {
  if (isRendered()) return [];

  return [
    `${AGENTS} does not match its sources: run node .scaiffold/scripts/cli/context.mjs render, and make changes with that script`,
  ];
}

// Claude Code loads AGENTS.md when the project has instructions of its own.
function missingImport() {
  const present = CLAUDE_FILES.filter((file) => existsSync(file));
  if (!present.length || present.some((file) => importsAgents(read(file)))) return [];

  return [
    `${present[0]} does not import ${AGENTS}, so Claude Code does not read it: add the line @${AGENTS} to CLAUDE.md`,
  ];
}

// Returns the Markdown files that this commit adds.
function addedMarkdown() {
  const args = ['diff', '--cached', '--name-only', '--diff-filter=A', '-z', '--', '*.md'];
  const { status, stdout, stderr } = spawnSync('git', args, { encoding: 'utf8' });

  if (status !== 0) throw new Error(`git diff failed: ${stderr}`);

  return stdout.split('\0').filter(Boolean);
}

// No new notes, summaries or plans: work in progress goes to openspec/changes/.
// Only added files are checked, so those a project already had are left alone.
function strayMarkdown() {
  const { names, folders } = config('core').allowedMarkdown;
  const own = loadProject().markdown ?? [];

  return addedMarkdown()
    .filter(
      (path) =>
        ![...names, ...own].includes(basename(path)) &&
        ![...folders, ...own].some((folder) => path.startsWith(`${folder}/`)),
    )
    .map(
      (path) =>
        `${path} is not expected: use openspec/changes/, or allow it with node .scaiffold/scripts/cli/context.mjs add markdown <name or folder>`,
    );
}

// Paths written in the documentation exist. Only paths inside .scaiffold/ are
// checked.
function stalePaths() {
  const isOptional = (path) => OPTIONAL_FOLDERS.some((folder) => `${path}/`.startsWith(`${folder}/`));

  return DOCS_WITH_PATHS.filter((doc) => existsSync(doc)).flatMap((doc) => {
    const paths = [...read(doc).matchAll(SCAIFFOLD_PATH)].map(([path]) => path);

    return paths
      .filter((path) => !existsSync(path) && !isOptional(path))
      .map((path) => `${doc} mentions ${path}, which does not exist: fix or remove the mention`);
  });
}

export default [outdatedBlock, missingImport, stalePaths, strayMarkdown];
