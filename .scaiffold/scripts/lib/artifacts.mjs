// The structure that the gates require from the files of a change. The same
// format is asked for in openspec/config.yaml: keep both in step.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { filesIn, read } from './files.mjs';

// Where each component is documented.
const COMPONENT_DOCS = '.scaiffold/context/architecture';

// A component in the proposal: - `kebab-name` (added): what it is for
const COMPONENT = /^[-*] `([a-z0-9]+(?:-[a-z0-9]+)*)` \((added|changed|removed)\):/;

// What the design says about each component, and its document afterwards.
const DESIGN_FIELDS = ['Responsibility', 'Interface', 'Dependencies'];
const DOC_SECTIONS = ['Responsibility', 'Interface', 'Constraints'];

// Template comments do not count as content.
const COMMENT = /<!--[\s\S]*?-->/g;

// Returns the text under a heading, up to the next one of the same or a higher
// level. Returns null when the heading is not there.
function section(text, level, title) {
  const lines = text.replace(COMMENT, '').split('\n');
  const start = lines.findIndex((line) => line.trim() === `${'#'.repeat(level)} ${title}`);
  if (start < 0) return null;

  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => new RegExp(`^#{1,${level}} `).test(line));

  return rest
    .slice(0, end < 0 ? rest.length : end)
    .join('\n')
    .trim();
}

// Returns one error for each "##" section of a file that is missing or empty.
function emptySections(file, titles) {
  const text = read(file);

  return titles
    .filter((title) => !section(text, 2, title))
    .map((title) => `${file} needs content: add it under "## ${title}"`);
}

// Returns the components listed in the proposal of a change.
function componentsOf(folder) {
  const lines = (section(read(`${folder}/proposal.md`), 2, 'Components') ?? '').split('\n');

  return lines
    .map((line) => line.match(COMPONENT))
    .filter(Boolean)
    .map(([, name, action]) => ({ name, action }));
}

// The proposal states its limits and lists components in the expected format.
function proposalErrors(folder) {
  const file = `${folder}/proposal.md`;
  const errors = emptySections(file, ['Components', 'Out of Scope']);
  const body = section(read(file), 2, 'Components');

  if (body && !/^none\.?$/i.test(body)) {
    const invalid = body.split('\n').filter((line) => /^[-*] /.test(line) && !COMPONENT.test(line));
    const format = '- `kebab-name` (added|changed|removed): purpose';

    if (invalid.length || !componentsOf(folder).length) errors.push(`${file} must list components as: ${format}`);
  }

  return errors;
}

// The design describes every component that stays, and the security impact.
function designErrors(folder, components) {
  const file = `${folder}/design.md`;
  if (!existsSync(file)) return components.length ? [`${file} is missing: the change has components`] : [];

  const described = section(read(file), 2, 'Components') ?? '';

  const componentErrors = components
    .filter(({ action }) => action !== 'removed')
    .flatMap(({ name }) => {
      const body = section(described, 3, name);
      if (!body) return [`${file} does not describe "### ${name}" under "## Components": add that section`];

      return DESIGN_FIELDS.filter((field) => !new RegExp(`^([-*] |#### )?(\\*\\*)?${field}\\b`, 'm').test(body)).map(
        (field) => `${file} does not give the ${field} of ${name}: add "- ${field}: ..."`,
      );
    });

  return [...emptySections(file, ['Security Impact']), ...componentErrors];
}

// Every component has its own group of tasks.
function taskGroupErrors(folder, components) {
  const file = `${folder}/tasks.md`;
  const headings = read(file)
    .split('\n')
    .filter((line) => line.startsWith('## '));

  return components
    .filter(({ name }) => !headings.some((heading) => heading.split(/[\s:]+/).includes(name)))
    .map(({ name }) => `${file} has no task group for ${name}: add "## <number>. ${name}"`);
}

// Returns what is wrong with the structure of the artifacts of a change.
export function artifactErrors(folder) {
  const components = componentsOf(folder);

  return [...proposalErrors(folder), ...designErrors(folder, components), ...taskGroupErrors(folder, components)];
}

// Every component added or changed is documented, and removed ones are not.
export function componentDocErrors(folder) {
  return componentsOf(folder).flatMap(({ name, action }) => {
    const file = `${COMPONENT_DOCS}/${name}.md`;

    if (action === 'removed') return existsSync(file) ? [`${file} documents a removed component: delete it`] : [];

    return existsSync(file)
      ? emptySections(file, DOC_SECTIONS)
      : [`${file} is missing: create it with ${DOC_SECTIONS.map((title) => `"## ${title}"`).join(', ')}`];
  });
}

// Returns the names of the scenarios that a change adds or modifies.
function scenariosOf(folder) {
  const specs = `${folder}/specs`;
  if (!existsSync(specs)) return [];

  return filesIn(specs).flatMap((file) =>
    read(file)
      .split(/^(?=## )/m)
      .filter((part) => !part.startsWith('## REMOVED'))
      .flatMap((part) => [...part.matchAll(/^#### Scenario:(.+)$/gm)].map(([, name]) => name.trim())),
  );
}

// Tells whether code outside openspec/ names the scenario. Git does the search,
// so that ignored files are skipped and any language works.
function isNamedInCode(scenario) {
  const label = `Scenario: ${scenario}`;
  const args = ['grep', '--untracked', '-I', '-h', '-F', '-e', label, '--', '.', ':!openspec', ':!*.md'];
  const { status, stdout, stderr } = spawnSync('git', args, { encoding: 'utf8' });

  // Status 1 means "not found"; anything higher is a failure.
  if (status === null || status > 1) throw new Error(`git grep failed: ${stderr}`);

  // "Scenario: Login" must not be satisfied by "Scenario: Login fails".
  return stdout.split('\n').some((line) => {
    const after = line.split(label).slice(1);
    return after.some((text) => !/^\s*[\w-]/.test(text));
  });
}

// Every scenario of the change is proven by something that names it.
export function scenarioErrors(folder) {
  return scenariosOf(folder)
    .filter((scenario) => !isNamedInCode(scenario))
    .map((scenario) => `no test names "Scenario: ${scenario}" in its name or a comment`);
}
