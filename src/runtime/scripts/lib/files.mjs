// File system helpers shared by the scripts. Importing this has no side effects.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
// The posix variant keeps "/" on Windows, so paths compare equal to paths.json.
import { join } from 'node:path/posix';
import { fileURLToPath } from 'node:url';

// Root of the repository. The scripts move there: all paths are relative to it.
export const ROOT = fileURLToPath(new URL('../../..', import.meta.url));

// Tests sit next to what they test, but are not part of the scaffold.
export function isTestFile(file) {
  return /\.test(-helper)?\.mjs$/.test(file);
}

// Returns the text of a file, with LF line endings.
export function read(file) {
  return readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
}

// Returns the content of one of the files in .scaiffold/config/.
export function config(name) {
  return JSON.parse(read(`.scaiffold/config/${name}.json`));
}

// Returns the paths inside a folder. A folder that does not exist is empty,
// because folders are only created when they get their first file.
export function list(folder) {
  if (!existsSync(folder)) return [];

  return readdirSync(folder).map((name) => join(folder, name));
}

// Returns every file under a path (or the path itself when it is a file).
export function filesIn(path) {
  if (!statSync(path).isDirectory()) return [path];

  return list(path).flatMap(filesIn);
}
