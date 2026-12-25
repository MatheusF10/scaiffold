// Where the installed scripts run from. It is apart from the shared helpers
// because it is computed from the installed location, inside .scaiffold/.

import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// The folder that holds the .scaiffold/ this file is in, however deep it sits.
function findRoot(file) {
  for (let folder = dirname(file); folder !== dirname(folder); folder = dirname(folder)) {
    if (basename(folder) === '.scaiffold') return dirname(folder);
  }
  throw new Error(`Not inside a .scaiffold folder: ${file}`);
}

// Root of the project. The scripts move there: all paths are relative to it.
export const ROOT = findRoot(fileURLToPath(import.meta.url));
