// The state of the setup interview, shared by the scripts that depend on it.
// Each question is pending while a "_Pending: <id>_" marker exists.

import { config, read } from './files.mjs';

// The only files that can hold a marker.
export const FILES = [
  'AGENTS.md',
  '.scaiffold/context/ARCHITECTURE.md',
  '.scaiffold/context/RULES.md',
  '.scaiffold/hooks/commands.sh',
];

// Returns the placeholder that a question leaves in a file until it is answered.
export function markerOf(id) {
  return `_Pending: ${id}_`;
}

// Returns the file that still holds the marker of a question, if any.
export function fileWithMarker(id) {
  return FILES.find((file) => read(file).includes(markerOf(id)));
}

// Returns the questions that are still pending, in interview order.
export function pendingQuestions() {
  return config('questions').filter(({ id }) => fileWithMarker(id));
}
