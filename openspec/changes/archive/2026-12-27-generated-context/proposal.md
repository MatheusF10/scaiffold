# Proposal

## Why

Project knowledge passes through several files in different formats, written by hand by agents, with rules about its structure that disagree and a size that only warnings limit. One project file, written by a script and rendered into `AGENTS.md`, makes it predictable and small.

## What Changes

- **BREAKING**: `ARCHITECTURE.md`, `RULES.md`, the context folders, `questions.json`, `paths.json`, `commands.sh` and the `_Pending_` markers are replaced.
- `core.json`, owned by scaiffold, defines the fields, their questions, the limits and the sealed rules.
- `project.json`, owned by the project, holds the answers, rules and commit commands.
- A script is the way to change `project.json`. It refuses unknown fields, code, long entries and a result over the limit.
- The same script renders a delimited block in `AGENTS.md` from both files. Text outside the block is kept.
- A commit warns when the block does not match its sources.
- New skills: `/scaiffold-explain` explains the project from its code, and `/scaiffold-sync` rewrites and updates the entries, including those of older installations.
- Archiving a change no longer requires component documents, and the OpenSpec config follows this structure.

## Capabilities

### New Capabilities
- `context-documentation`: how project knowledge is stored, written, rendered, validated and explained.

### Modified Capabilities

None.

## Impact

- The interview script, the context checks, the installer, the hook, the skills and the OpenSpec config change.
- Projects already installed keep their files. Moving to this version is manual, with `/scaiffold-sync` carrying the content over.

## Out of Scope

- Rules that apply to some paths only, with their checks: the next change.
- An update command that replaces the files scaiffold owns in an installed project: its own change.
- A shorter setup interview that answers from the code: its own change.

## Components

- `context-store` (added): reads, validates, writes and renders the two sources
- `context-checks` (changed): reports an outdated block and runs the project commands
- `workflow-gate` (changed): no longer requires component documents
- `installer` (changed): creates a blank project file and renders the block
- `context-skills` (changed): setup and finish use the script; explain and sync are added
