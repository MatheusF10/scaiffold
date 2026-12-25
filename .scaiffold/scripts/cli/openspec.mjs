#!/usr/bin/env node
// Runs the OpenSpec CLI installed for us:
//   node .scaiffold/scripts/cli/openspec.mjs <arguments>
//
// The only place that knows where OpenSpec lives. The file to run is taken from
// its package.json, so a new version may move it without breaking us.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PACKAGE = fileURLToPath(new URL('../../node_modules/@fission-ai/openspec', import.meta.url));
const MANIFEST = join(PACKAGE, 'package.json');

if (!existsSync(MANIFEST)) {
  console.error('OpenSpec is not installed: run npm install in .scaiffold/.');
  process.exit(1);
}

const { bin } = JSON.parse(readFileSync(MANIFEST, 'utf8'));
const env = { ...process.env, OPENSPEC_TELEMETRY: '0', DO_NOT_TRACK: '1' };
const args = [join(PACKAGE, bin.openspec), ...process.argv.slice(2)];
const { status } = spawnSync(process.execPath, args, { stdio: 'inherit', env });

process.exit(status ?? 1);
