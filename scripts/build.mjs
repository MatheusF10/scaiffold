// Generates dist/, the only code published to npm:
//   npm run build
// It copies src/ without tests, and also puts utils/ inside the installed
// scripts, so that they find the helpers where they run.
// It prints nothing on success: "npm pack --json" runs it through "prepack".

import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isTestFile } from '../src/utils/files.mjs';

// Where the installed scripts expect the shared helpers, inside the build.
const HELPERS_TARGET = 'tool/runtime/scripts/lib';

// Tells whether a source file belongs in the package. node_modules/ only shows
// up when someone ran npm inside src/.
function isPublished(path) {
  return !isTestFile(path) && basename(path) !== 'node_modules';
}

// Replaces the target with the built sources. Removing first drops the files
// whose source is gone. The target is dist/ or a temporary folder of ours.
export function build(root, target = join(root, 'dist')) {
  const source = join(root, 'src');
  const options = { recursive: true, filter: isPublished };

  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, options);
  cpSync(join(source, 'utils'), join(target, HELPERS_TARGET), options);
}

// Builds into a temporary folder, hands it to the caller and removes it, for
// those that need the built files without touching dist/. Returns what the
// caller returns. The folder is given with "/" separators, as filesIn expects.
export function withBuild(root, use) {
  const folder = mkdtempSync(join(tmpdir(), 'scaiffold-build-'));

  try {
    build(root, folder);
    return use(folder.replaceAll('\\', '/'));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

// Builds this repository when run as a script, not when a test imports it.
if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  build(fileURLToPath(new URL('..', import.meta.url)));
}
