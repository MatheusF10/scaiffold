// Checks the npm package before it is released. Run from the repository root:
//   node .github/pipelines/check-package.mjs <npm pack --json report>

import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withBuild } from '../../scripts/build.mjs';
import { filesIn, read } from '../../src/utils/files.mjs';

const CLI_PATH = 'dist/tool/cli/cli.mjs';
const REPOSITORY_URL = 'git+https://github.com/MatheusF10/scaiffold.git';

// The only files allowed besides the build: those npm always adds, and the
// banner of the README.
const OTHER_FILES = ['package.json', 'README.md', 'LICENSE', 'LICENSE.md', 'docs/banner.svg'];

// Returns the paths of the files listed in the npm pack report.
function packagedFilesIn(reportPath) {
  // Windows PowerShell writes a BOM when the report is redirected to a file.
  const report = readFileSync(reportPath, 'utf8').replace(/^\uFEFF/, '');
  const [{ files }] = JSON.parse(report);

  return files.map(({ path }) => path);
}

// Returns what the build of the current sources holds.
function builtFiles() {
  return withBuild('.', (folder) =>
    filesIn(folder).map((file) => `dist/${relative(folder, file).replaceAll('\\', '/')}`),
  );
}

// The package holds the whole build and nothing outside what is allowed, so
// that no workspace file, test or leftover of an older build gets published.
export function contentErrors(packagedFiles, built) {
  const errors = [];

  const missing = built.filter((file) => !packagedFiles.includes(file));
  if (missing.length) errors.push(`The npm package is missing: ${missing.join(', ')}`);

  const allowed = new Set([...built, ...OTHER_FILES]);
  const unexpected = packagedFiles.filter((file) => !allowed.has(file));
  if (unexpected.length) errors.push(`The npm package must not hold: ${unexpected.join(', ')}`);

  return errors;
}

// The fields of package.json that publishing depends on must be right.
function metadataErrors() {
  const packageJson = JSON.parse(read('package.json'));
  const releaseTag = process.env.RELEASE_TAG;
  const errors = [];

  if (packageJson.bin?.scaiffold !== CLI_PATH) errors.push(`package.json bin.scaiffold must be ${CLI_PATH}.`);

  if (packageJson.repository?.url !== REPOSITORY_URL) {
    errors.push(`package.json repository.url must be ${REPOSITORY_URL} for npm trusted publishing.`);
  }

  if (releaseTag && releaseTag.replace(/^v/, '') !== packageJson.version) {
    errors.push(`Release tag ${releaseTag} does not match package version ${packageJson.version}.`);
  }

  return errors;
}

// Reports every problem of the package described by the report.
function main(reportPath) {
  if (!reportPath) throw new Error('Pass the path to the npm pack JSON report.');

  const packagedFiles = packagedFilesIn(reportPath);
  const errors = [...contentErrors(packagedFiles, builtFiles()), ...metadataErrors()];

  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }

  console.log(`Verified scaiffold CLI and ${packagedFiles.length} packaged files.`);
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) main(process.argv[2]);
