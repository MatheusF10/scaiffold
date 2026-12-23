import { readFileSync } from 'node:fs';

const reportPath = process.argv[2];
if (!reportPath) throw new Error('Pass the path to the npm pack JSON report.');

const packageJson = JSON.parse(readFileSync('package.json', 'utf8'));
const report = readFileSync(reportPath, 'utf8').replace(/^\uFEFF/, '');
const [{ files }] = JSON.parse(report);
const releaseTag = process.env.RELEASE_TAG;
const packagedFiles = new Set(files.map(({ path }) => path));
const requiredFiles = [
  'bin/cli.mjs',
  '.agents/package.json',
  '.agents/scripts/setup.mjs',
  '.agents/skills/scaiffold-build/SKILL.md',
];
const missingFiles = requiredFiles.filter((file) => !packagedFiles.has(file));
const tagVersion = releaseTag?.replace(/^v/, '');
const repositoryUrl = 'git+https://github.com/MatheusF10/scaiffold.git';

if (packageJson.bin?.scaiffold !== 'bin/cli.mjs' || missingFiles.length) {
  console.error('The npm package is missing its scaiffold CLI entry point or required files.');
  if (missingFiles.length) console.error(`Missing: ${missingFiles.join(', ')}`);
  process.exit(1);
}

if (packageJson.repository?.url !== repositoryUrl) {
  console.error(`package.json repository.url must be ${repositoryUrl} for npm trusted publishing.`);
  process.exit(1);
}

if (tagVersion && packageJson.version !== tagVersion) {
  console.error(`Release tag ${releaseTag} does not match package version ${packageJson.version}.`);
  process.exit(1);
}

console.log(`Verified scaiffold CLI and ${packagedFiles.size} packaged files.`);
