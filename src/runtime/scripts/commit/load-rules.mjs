// Loads the rules in rules/. A rule is a function that returns a list of
// messages, empty when there is nothing wrong. The default export of a file
// holds rules that warn on commit; its "blocking" export, rules that reject it.

import { readdirSync } from 'node:fs';
import { isTestFile } from '../lib/files.mjs';

const CHECKS_FOLDER = new URL('./rules/', import.meta.url);

// Returns the rules of every file, in file name order so that the output is
// stable.
export async function loadRules() {
  const fileNames = readdirSync(CHECKS_FOLDER)
    .filter((name) => name.endsWith('.mjs') && !isTestFile(name))
    .sort();

  const modules = await Promise.all(fileNames.map((name) => import(new URL(name, CHECKS_FOLDER))));

  return modules.map((module) => ({ blocking: module.blocking ?? [], warnings: module.default ?? [] }));
}
