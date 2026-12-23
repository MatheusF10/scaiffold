// Rules about the project knowledge and the documentation that points to it.

import { existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path/posix';
import { config, list, read } from '../files.mjs';

// Folder that holds the project knowledge.
const CONTEXT = '.agents/context';

// Documents that write paths out in full and can therefore go stale.
const DOCS_WITH_PATHS = ['AGENTS.md', 'README.md', 'openspec/config.yaml'];

// paths.json has one entry per area, with an optional main "file" and an
// optional "folder" for its details.
const areas = () => Object.values(config('paths'));

// Areas whose main file can be read. A missing one is reported by missingFiles.
const areasWithFile = () => areas().filter(({ file }) => file && existsSync(file));

// Returns the targets of the Markdown links in a file, as paths from the root.
// Web addresses and #anchors are ignored.
const linksIn = (file) => [...read(file).matchAll(/\]\(([^)#:]+)\)/g)].map(([, link]) => join(dirname(file), link));

// Every main file in paths.json exists.
function missingFiles() {
  return areas()
    .filter(({ file }) => file && !existsSync(file))
    .map(({ file }) => `${file} is missing`);
}

// Everything inside context/ is listed in paths.json.
// Catches renamed folders and loose files.
function unknownEntries() {
  const known = areas().flatMap(({ file, folder }) => [file, folder]);
  return list(CONTEXT)
    .filter((path) => !known.includes(path))
    .map((path) => `${path} is not listed in paths.json`);
}

// Links in main files point to something that exists.
function brokenLinks() {
  return areasWithFile().flatMap(({ file }) =>
    linksIn(file)
      .filter((link) => !existsSync(link))
      .map((link) => `${file} links to ${link}, which does not exist`));
}

// Every file in a folder is referenced by its main file.
// Without a reference, nobody knows when to read it. Areas without a main file
// are skipped.
function unreferencedFiles() {
  return areasWithFile().flatMap(({ file, folder }) =>
    list(folder)
      .filter((path) => !linksIn(file).includes(path))
      .map((path) => `${path} is not referenced in ${file}`));
}

// AGENTS.md mentions every main file and folder.
// It is the map that agents start from.
function unmentionedInAgents() {
  const agents = read('AGENTS.md');
  return areas()
    .flatMap(({ file, folder }) => [file && basename(file), folder && `${basename(folder)}/`])
    .filter((label) => label && !agents.includes(label))
    .map((label) => `AGENTS.md does not mention ${label}`);
}

// Paths written in the documentation exist.
// Only paths starting with ".agents/" are checked, patterns with "*" are not.
// The folders in paths.json may be mentioned before they exist.
function stalePaths() {
  const optional = areas().map(({ folder }) => folder);
  const isOptional = (path) => optional.some((folder) => `${path}/`.startsWith(`${folder}/`));
  return DOCS_WITH_PATHS.filter((doc) => existsSync(doc)).flatMap((doc) =>
    [...read(doc).matchAll(/\.agents\/[\w./-]*[\w/](?![-\w*])/g)]
      .filter(([path]) => !existsSync(path) && !isOptional(path))
      .map(([path]) => `${doc} mentions ${path}, which does not exist`));
}

export default [missingFiles, unknownEntries, brokenLinks, unreferencedFiles, unmentionedInAgents, stalePaths];
