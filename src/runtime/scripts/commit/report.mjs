// Presents what the commit checks found: one block that is hard to miss and, on
// GitHub, annotations on the run and a job summary.

import { appendFileSync } from 'node:fs';

const LINE = '='.repeat(72);

// Terminal colours, used only when a person is looking.
const YELLOW = '\x1b[1;33m';
const RED = '\x1b[1;31m';
const RESET = '\x1b[0m';

// A message ends up in a workflow command, where these characters have a meaning.
// Escaping them keeps a file name from injecting a command.
function escapeCommand(text) {
  return text.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
}

// Returns the block shown in the terminal.
function block(errors, warnings, color) {
  const paint = (code, text) => (color ? `${code}${text}${RESET}` : text);
  const lines = [];

  if (errors.length) {
    lines.push(paint(RED, LINE), paint(RED, `  REJECTED: ${errors.length} problem(s) block this commit`));
    lines.push(paint(RED, LINE), ...errors.map((message, index) => `  ${index + 1}. ${message}`));
  }

  if (warnings.length) {
    lines.push(paint(YELLOW, LINE), paint(YELLOW, `  WARNINGS: ${warnings.length} problem(s) still need fixing`));
    lines.push(paint(YELLOW, LINE), ...warnings.map((message, index) => `  ${index + 1}. ${message}`));
    lines.push('', '  They will be back on every commit until they are fixed.');
  }

  return [...lines, paint(errors.length ? RED : YELLOW, LINE)].join('\n');
}

// Adds the annotations of a GitHub run and its job summary.
function reportToGitHub(errors, warnings, summaryFile) {
  for (const message of errors) console.log(`::error::${escapeCommand(message)}`);
  for (const message of warnings) console.log(`::warning::${escapeCommand(message)}`);

  if (!summaryFile) return;

  // Indented as code, so that a file name is not read as Markdown.
  const items = [...errors, ...warnings].map((message) => `    ${message.replace(/[\r\n]+/g, ' ')}`);
  appendFileSync(summaryFile, `## scaiffold: ${items.length} problem(s)\n\n${items.join('\n')}\n`);
}

// Shows everything found. Prints nothing when there is nothing.
export function report({ errors, warnings }, env = process.env) {
  if (!errors.length && !warnings.length) return;

  if (env.GITHUB_ACTIONS === 'true') reportToGitHub(errors, warnings, env.GITHUB_STEP_SUMMARY);

  console.error(block(errors, warnings, process.stderr.isTTY && !env.NO_COLOR));
}
