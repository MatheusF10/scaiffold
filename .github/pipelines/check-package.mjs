// Checks the npm package before it is released. Run from the repository root:
//   node .github/pipelines/check-package.mjs <npm pack --json report>

import { readFileSync } from 'node:fs';
import { filesIn, isTestFile, read } from '../../.scaiffold/scripts/lib/files.mjs';
import { CI_TEMPLATE, OPENSPEC_CONFIG, skillsIn, TEMPLATE } from '../../bin/template.mjs';

const CLI_PATH = 'bin/cli.mjs';
const REPOSITORY_URL = 'git+https://github.com/MatheusF10/scaiffold.git';

// Returns the paths of the files listed in the npm pack report.
function packagedFilesIn(reportPath) {
  // Windows PowerShell writes a BOM when the report is redirected to a file.
  const report = readFileSync(reportPath, 'utf8').replace(/^\uFEFF/, '');
  const [{ files }] = JSON.parse(report);

  return new Set(files.map(({ path }) => path));
}

// Everything the CLI runs or copies must be in the package.
function contentErrors(packagedFiles) {
  const errors = [];

  const skills = skillsIn('.');
  if (!skills.length) errors.push('No skills found in .scaiffold/skills.');

  const requiredFiles = ['bin', ...TEMPLATE, CI_TEMPLATE, OPENSPEC_CONFIG, ...skills]
    .flatMap(filesIn)
    .filter((file) => !isTestFile(file));
  const missingFiles = requiredFiles.filter((file) => !packagedFiles.has(file));
  if (missingFiles.length) errors.push(`The npm package is missing: ${missingFiles.join(', ')}`);

  const testFiles = [...packagedFiles].filter(isTestFile);
  if (testFiles.length) errors.push(`The npm package must not hold tests: ${testFiles.join(', ')}`);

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

const reportPath = process.argv[2];
if (!reportPath) throw new Error('Pass the path to the npm pack JSON report.');

const packagedFiles = packagedFilesIn(reportPath);
const errors = [...contentErrors(packagedFiles), ...metadataErrors()];

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`Verified scaiffold CLI and ${packagedFiles.size} packaged files.`);
