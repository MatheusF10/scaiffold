// The project knowledge: its two sources and the block of AGENTS.md rendered
// from them. config/core.json belongs to scaiffold and project.json to the
// project. This is the only code that reads, validates, writes and renders them.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { config, read } from './files.mjs';
import { toJson } from './json.mjs';

export const PROJECT = '.scaiffold/project.json';
export const AGENTS = 'AGENTS.md';

// The block in AGENTS.md sits between these two lines.
const START = '<!-- scaiffold:start -->';
const END = '<!-- scaiffold:end -->';

// An entry is one line: it must not add headings, tables or code to the block,
// nor open or close an HTML comment, which would end the block early.
const LINE_BREAK = /[\r\n\u2028\u2029]/;
const MARKUP = /```|~~~|<!--|-->|^\s*[#|]/;

// An import of AGENTS.md, as Claude Code reads it. Inline code is not an import.
const IMPORT = /(^|\s)@(\.{1,2}\/)*AGENTS\.md(?![\w-])/m;

export function importsAgents(text) {
  return IMPORT.test(text.replace(/`[^`\n]*`/g, ''));
}

// Returns every field of the core, in interview order: those of the sections of
// the block, then the settings. A field holds a list unless it is a text. Its
// group is the key that holds it in the project file; settings have none.
export function allFields() {
  const { sections, settings } = config('core');
  const groups = [...sections, { fields: settings }];

  return groups.flatMap(({ group, fields = {} }) =>
    Object.entries(fields).map(([id, field]) => ({ id, ...field, group, list: !field.text })),
  );
}

// Tells whether a value is an object with keys, and not a list.
function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

// Returns the fields of a project file by name, failing on one that is not where
// it belongs.
function flatten(file) {
  if (!isObject(file)) throw new Error(`${PROJECT} must hold an object`);

  const groups = new Set(allFields().map(({ group }) => group));

  const entries = Object.entries(file).flatMap(([key, value]) => {
    if (!groups.has(key)) {
      const { group } = fieldOf(key);
      if (group) throw new Error(`${key} belongs inside "${group}"`);

      return [[key, value]];
    }

    if (!isObject(value)) throw new Error(`"${key}" must hold an object`);

    return Object.entries(value).map(([id, inner]) => {
      if (fieldOf(id).group !== key) throw new Error(`${id} does not belong inside "${key}"`);

      return [id, inner];
    });
  });

  return Object.fromEntries(entries);
}

// Returns the project file for these fields, grouped and in the order of the core.
function nest(project) {
  const file = {};

  for (const { id, group } of allFields()) {
    if (!Object.hasOwn(project, id)) continue;

    if (group) file[group] = { ...file[group], [id]: project[id] };
    else file[id] = project[id];
  }

  return file;
}

// Returns a field of the core, or fails with the fields that exist.
export function fieldOf(id) {
  const fields = allFields();
  const field = fields.find((candidate) => candidate.id === id);
  if (!field) throw new Error(`unknown field "${id}", use one of: ${fields.map((item) => item.id).join(', ')}`);

  return field;
}

// Fails when a text cannot be an entry. Commit commands are shell code and are
// never rendered, so only their size and line count matter.
function checkEntry(id, text) {
  const { limits } = config('core');

  if (typeof text !== 'string') throw new Error(`${id} must hold text`);
  if (LINE_BREAK.test(text)) throw new Error(`${id} takes one line per entry`);
  if (text.length > limits.entry) throw new Error(`${id} has an entry over ${limits.entry} characters: shorten it`);
  if (id !== 'commands' && MARKUP.test(text)) throw new Error(`${id} takes plain text, without code or headings`);
}

// Fails when the project file holds something the script would not have written.
function checkProject(project) {
  for (const [id, value] of Object.entries(project)) {
    const { list } = fieldOf(id);
    if (Boolean(list) !== Array.isArray(value)) throw new Error(`${id} must be ${list ? 'a list' : 'a text'}`);

    for (const entry of [value].flat()) checkEntry(id, entry);
  }
}

// Returns the fields of the project file.
export function loadProject() {
  if (!existsSync(PROJECT)) throw new Error(`${PROJECT} is missing: create it holding {}`);

  const project = flatten(JSON.parse(read(PROJECT)));
  checkProject(project);

  return project;
}

// Returns the fields with a question that the project has not answered. An empty
// value is an answer: the user has nothing to say about it.
export function pendingFields(project = loadProject()) {
  return allFields().filter(({ id, question }) => question && !Object.hasOwn(project, id));
}

// Returns the lines of one field: nothing when it is absent or empty.
function fieldLines(project, id) {
  const { label } = fieldOf(id);
  const value = project[id];
  if (!value?.length) return [];

  return Array.isArray(value)
    ? [`### ${label}`, '', ...value.map((entry) => `- ${entry}`), '']
    : [`- ${label}: ${value}`];
}

// Returns the lines of one section of the block: its sealed rules, then what the
// project says. Nothing when it has neither.
function sectionLines(project, { title, rules = [], fields = {} }) {
  const body = [...rules.map((rule) => `- ${rule}`)];

  for (const id of Object.keys(fields)) {
    const lines = fieldLines(project, id);

    // A list has its own heading, which needs a blank line before it.
    if (lines[0]?.startsWith('###') && body.length && body.at(-1) !== '') body.push('');
    body.push(...lines);
  }

  if (!body.length) return [];
  if (body.at(-1) === '') body.pop();

  return [`## ${title}`, '', ...body, ''];
}

// Returns the block for the project, markers included.
export function renderBlock(project) {
  const { sections, limits } = config('core');
  const unfinished = pendingFields(project).length ? ['The setup is not finished: run `/scaiffold-setup`.', ''] : [];
  const lines = [START, '', ...unfinished, ...sections.flatMap((section) => sectionLines(project, section)), END];

  if (lines.length > limits.lines) {
    throw new Error(`the block would have ${lines.length} lines, over ${limits.lines}: shorten or remove entries`);
  }

  return lines.join('\n');
}

// Returns AGENTS.md with the block in place. Text outside the block is kept.
function withBlock(text, block) {
  if (!text) return `# AGENTS.md\n\n${block}\n`;

  const lines = text.split('\n');
  const start = lines.indexOf(START);
  const end = lines.indexOf(END);

  if (start < 0 && end < 0) return `${text.trimEnd()}\n\n${block}\n`;

  const paired = start >= 0 && end > start && start === lines.lastIndexOf(START) && end === lines.lastIndexOf(END);
  if (!paired) throw new Error(`${AGENTS} needs exactly one "${START}" line followed by one "${END}" line`);

  return [...lines.slice(0, start), block, ...lines.slice(end + 1)].join('\n');
}

// Tells whether AGENTS.md holds what the sources render.
export function isRendered() {
  const current = existsSync(AGENTS) ? read(AGENTS) : '';

  return current === withBlock(current, renderBlock(loadProject()));
}

// Writes AGENTS.md, keeping the line endings it has.
export function render(project = loadProject()) {
  const raw = existsSync(AGENTS) ? readFileSync(AGENTS, 'utf8') : '';
  const text = withBlock(raw.replace(/\r\n/g, '\n'), renderBlock(project));

  writeFileSync(AGENTS, raw.includes('\r\n') ? text.replaceAll('\n', '\r\n') : text);
}

// Saves a new project file and renders the block. Everything is checked before
// the first write, so that a refused change leaves both files as they were.
export function save(project) {
  checkProject(project);
  render(project);
  writeFileSync(PROJECT, toJson(nest(project)));
}
