// Rules about the project knowledge and the documentation that points to it.

import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path/posix';
import { config, filesIn, list, read } from '../../lib/files.mjs';

// Folder that holds the project knowledge.
const CONTEXT = '.scaiffold/context';

// Documents that write paths out in full and can therefore go stale.
const DOCS_WITH_PATHS = ['AGENTS.md', 'README.md', 'openspec/config.yaml'];

// The target of a Markdown link. Web addresses and #anchors do not match.
const MARKDOWN_LINK = /\]\(([^)#:]+)\)/g;

// A path inside .scaiffold/. Patterns with "*" do not match.
const SCAIFFOLD_PATH = /\.scaiffold\/[\w./-]*[\w/](?![-\w*])/g;

// A main file longer than this must move a subject into its folder.
const MAX_LINES = 150;

// Code blocks and inline code may show tables or HTML as examples.
const CODE = /^```[\s\S]*?^```|`[^`\n]*`/gm;

// The line under a table header, and an HTML tag or comment.
const TABLE = /^\s*\|?\s*:?-+:?\s*\|[\s|:-]*$/m;
const HTML = /<!--|<\/?[a-z][a-z0-9-]*(\s[^<>]*)?\/?>/i;

// Returns the areas of paths.json. Each one has an optional main "file" and an
// optional "folder" for its details.
function areas() {
  return Object.values(config('paths'));
}

// Returns the areas whose main file can be read. A missing one is reported by
// missingFiles.
function areasWithFile() {
  return areas().filter(({ file }) => file && existsSync(file));
}

// Returns the targets of the Markdown links in a file, as paths from the root.
function linksIn(file) {
  const matches = [...read(file).matchAll(MARKDOWN_LINK)];

  return matches.map(([, link]) => join(dirname(file), link));
}

// Every main file in paths.json exists.
function missingFiles() {
  return areas()
    .filter(({ file }) => file && !existsSync(file))
    .map(({ file }) => `${file} is missing: create it, or remove it from paths.json`);
}

// Everything inside context/ is listed in paths.json.
// Catches renamed folders and loose files.
function unknownEntries() {
  const known = areas().flatMap(({ file, folder }) => [file, folder]);

  return list(CONTEXT)
    .filter((path) => !known.includes(path))
    .map((path) => `${path} is not listed in paths.json: move it into a listed folder or add it`);
}

// Links in main files point to something that exists.
function brokenLinks() {
  return areasWithFile().flatMap(({ file }) =>
    linksIn(file)
      .filter((link) => !existsSync(link))
      .map((link) => `${file} links to ${link}, which does not exist: fix or remove the link`),
  );
}

// Every file in a folder is referenced by its main file.
// Without a reference, nobody knows when to read it. Areas without a main file
// are skipped.
function unreferencedFiles() {
  return areasWithFile().flatMap(({ file, folder }) => {
    const links = linksIn(file);

    return list(folder)
      .filter((path) => !links.includes(path))
      .map((path) => `${path} is not referenced in ${file}: add a link and when to read it under Details`);
  });
}

// AGENTS.md mentions every main file and folder.
// It is the map that agents start from.
function unmentionedInAgents() {
  const agents = read('AGENTS.md');

  const labels = areas().flatMap(({ file, folder }) => [file && basename(file), folder && `${basename(folder)}/`]);

  return labels
    .filter((label) => label && !agents.includes(label))
    .map((label) => `AGENTS.md does not mention ${label}: add it under "Where things live"`);
}

// Main files stay short, so that they can be read first.
function longFiles() {
  return areasWithFile()
    .filter(({ file }) => read(file).trimEnd().split('\n').length > MAX_LINES)
    .map(({ file, folder }) => `${file} passes ${MAX_LINES} lines: move a subject to ${folder}/`);
}

// Folders of an area hold files only.
function nestedFolders() {
  return areas()
    .flatMap(({ folder }) => list(folder))
    .filter((path) => statSync(path).isDirectory())
    .map((path) => `${path} is a folder: move its files up one level`);
}

// AGENTS.md and the context files read well as source: no tables or HTML.
function tablesAndHtml() {
  const files = ['AGENTS.md', ...filesIn(CONTEXT).filter((path) => path.endsWith('.md'))];

  return files.flatMap((file) => {
    const text = read(file).replace(CODE, '');
    const found = [TABLE.test(text) && 'a table', HTML.test(text) && 'HTML'].filter(Boolean);

    return found.map((what) => `${file} has ${what}: rewrite it with headings and lists`);
  });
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
  const { names, folders } = config('markdown');

  return addedMarkdown()
    .filter((path) => !names.includes(basename(path)) && !folders.some((folder) => path.startsWith(`${folder}/`)))
    .map((path) => `${path} is not expected: use openspec/changes/, or allow it in .scaiffold/config/markdown.json`);
}

// Paths written in the documentation exist. Only paths inside .scaiffold/ are
// checked, and the folders in paths.json may be mentioned before they exist.
function stalePaths() {
  const optionalFolders = areas().map(({ folder }) => folder);
  const isOptional = (path) => optionalFolders.some((folder) => `${path}/`.startsWith(`${folder}/`));

  return DOCS_WITH_PATHS.filter((doc) => existsSync(doc)).flatMap((doc) => {
    const paths = [...read(doc).matchAll(SCAIFFOLD_PATH)].map(([path]) => path);

    return paths
      .filter((path) => !existsSync(path) && !isOptional(path))
      .map((path) => `${doc} mentions ${path}, which does not exist: fix or remove the mention`);
  });
}

export default [
  missingFiles,
  unknownEntries,
  brokenLinks,
  unreferencedFiles,
  unmentionedInAgents,
  stalePaths,
  longFiles,
  nestedFolders,
  tablesAndHtml,
  strayMarkdown,
];
