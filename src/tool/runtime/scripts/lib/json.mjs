// Writes JSON as a formatter would, so that a file written by our scripts does
// not fail the project's lint. Objects take one key per line; a list stays on one
// line when it fits.

import { existsSync } from 'node:fs';
import { read } from './files.mjs';

// Used when the project does not say otherwise.
const DEFAULT = { indent: '  ', columns: 2, width: 80 };

// Returns the layout of the project: the one of its biome.json, with the defaults
// of Biome, when it has one that can be read.
export function layout() {
  if (!existsSync('biome.json')) return DEFAULT;

  try {
    const { formatter, json } = JSON.parse(read('biome.json'));
    const { indentStyle = 'tab', indentWidth = 2, lineWidth = 80 } = { ...formatter, ...json?.formatter };
    const indent = indentStyle === 'tab' ? '\t' : ' '.repeat(indentWidth);

    return { indent, columns: indentWidth, width: lineWidth };
  } catch {
    // A file with comments is not plain JSON: the layout is only a nicety.
    return DEFAULT;
  }
}

// Returns a value as text. "used" is how much of the line is already taken: the
// indentation, the key before the value and the comma after it.
function write(value, style, depth, used) {
  if (!value || typeof value !== 'object') return JSON.stringify(value);

  const isList = Array.isArray(value);
  const [open, close] = isList ? '[]' : '{}';
  const entries = isList ? value.map((item) => ['', item]) : Object.entries(value);
  if (!entries.length) return `${open}${close}`;

  if (isList) {
    const line = `[${value.map((item) => JSON.stringify(item)).join(', ')}]`;
    if (used + line.length <= style.width) return line;
  }

  const lines = entries.map(([key, item], index) => {
    const label = isList ? '' : `${JSON.stringify(key)}: `;
    const comma = index < entries.length - 1 ? ',' : '';
    const taken = style.columns * (depth + 1) + label.length + comma.length;

    return `${style.indent.repeat(depth + 1)}${label}${write(item, style, depth + 1, taken)}${comma}`;
  });

  return `${open}\n${lines.join('\n')}\n${style.indent.repeat(depth)}${close}`;
}

// Returns the content of a JSON file holding the value.
export function toJson(value, style = layout()) {
  return `${write(value, style, 0, 0)}\n`;
}
