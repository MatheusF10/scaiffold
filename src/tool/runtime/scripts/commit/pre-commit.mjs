// Runs every check of a commit. Called by .scaiffold/hooks/pre-commit, or by hand:
//   node .scaiffold/scripts/commit/pre-commit.mjs [--strict]
// Only the blocking rules (new secrets) reject the commit. Everything else is
// reported as a warning at the end, and every step runs whatever the others did.
// With --strict, a warning fails too: for callers that need a yes or no.

import { spawnSync } from 'node:child_process';
import { loadProject, PROJECT } from '../lib/context.mjs';
import { ROOT } from '../lib/root.mjs';
import { loadRules } from './load-rules.mjs';
import { report } from './report.mjs';
import { warnUnstaged } from './staged.mjs';

const VALIDATE = ['validate', '--all', '--strict', '--no-interactive'];

// Keep OpenSpec from sending usage data, also when a project command runs it.
Object.assign(process.env, { OPENSPEC_TELEMETRY: '0', DO_NOT_TRACK: '1' });

// Runs the rules of rules/. A rule that cannot run is a finding itself:
// one that may block must not be skipped silently.
async function runRules(errors, warnings) {
  // A file that cannot be loaded stops the script, which rejects the commit: it
  // may be the one that looks for secrets.
  for (const rules of await loadRules()) {
    const canBlock = rules.blocking.length > 0;
    const run = (rule, found) => {
      try {
        found.push(...rule());
      } catch (error) {
        (canBlock ? errors : warnings).push(`check ${rule.name} could not run: ${error.message}`);
      }
    };

    for (const rule of rules.blocking) run(rule, errors);
    for (const rule of rules.warnings) run(rule, warnings);
  }
}

// Says when the files on disk differ from what is staged. Not counted: partial
// commits are a normal thing to do.
function noteUnstaged(warnings) {
  try {
    warnUnstaged();
  } catch (error) {
    warnings.push(`could not tell which files are not staged: ${error.message}`);
  }
}

// Specs and changes must be valid. The output is only shown on failure.
function validateSpecs(warnings) {
  const args = ['.scaiffold/scripts/cli/openspec.mjs', ...VALIDATE];
  const { status, stdout, stderr } = spawnSync(process.execPath, args, { encoding: 'utf8' });
  if (status === 0) return;

  process.stderr.write(`${stdout}${stderr}`);
  warnings.push(`specs are not valid: run node .scaiffold/scripts/cli/openspec.mjs ${VALIDATE.join(' ')}`);
}

// Project build, lint and test commands, in order: the first one that fails
// stops the rest.
function runCommands(warnings) {
  let commands;

  try {
    commands = loadProject().commands ?? [];
  } catch (error) {
    warnings.push(`no build, lint or test ran: ${error.message}`);
    return;
  }

  for (const command of commands) {
    const { status, error } = spawnSync('sh', ['-e', '-c', command], { stdio: 'inherit' });
    if (status === 0) continue;

    const reason = error ? `could not run: ${error.message}` : 'failed: see its output above and fix it';
    warnings.push(`the command "${command}" of ${PROJECT} ${reason}`);
    return;
  }
}

process.chdir(ROOT);

const errors = [];
const warnings = [];

await runRules(errors, warnings);
noteUnstaged(warnings);
validateSpecs(warnings);
runCommands(warnings);

report({ errors, warnings });

const strict = process.argv.includes('--strict');
process.exitCode = errors.length || (strict && warnings.length) ? 1 : 0;
