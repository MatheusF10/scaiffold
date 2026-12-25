// Generates dist/, the only code published to npm:
//   npm run build
// It copies src/ as it is, without tests, so relative imports work in both.
// It prints nothing on success: "npm pack --json" runs it through "prepack".

import { cpSync, rmSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isTestFile } from '../src/runtime/scripts/lib/files.mjs';

// Tells whether a source file belongs in the package. node_modules/ only shows
// up when someone ran npm inside src/.
function isPublished(path) {
  return !isTestFile(path) && basename(path) !== 'node_modules';
}

// Replaces dist/ with a copy of src/. Removing first drops the files whose
// source is gone. Both paths are fixed names under the given repository.
export function build(root) {
  const target = join(root, 'dist');

  rmSync(target, { recursive: true, force: true });
  cpSync(join(root, 'src'), target, { recursive: true, filter: isPublished });
}

// Builds this repository when run as a script, not when a test imports it.
if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  build(fileURLToPath(new URL('..', import.meta.url)));
}
