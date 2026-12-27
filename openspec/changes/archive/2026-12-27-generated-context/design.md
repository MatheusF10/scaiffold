# Design

## Context

The interview replaces markers in three files, the commit checks validate their shape, and the installer appends a pointer to an existing `AGENTS.md`. See proposal.md - Why.

## Goals / Non-Goals

**Goals:**

- One file a project owns, one generated file a person reads.
- The format is guaranteed when writing, not warned about afterwards.

**Non-Goals:**

- Judging whether an entry is true or useful, which no script can do.
- Rejecting commits: these stay warnings.

## Decisions

- Everything always needed is rendered into `AGENTS.md`, which every tool loads by itself, instead of files the agent must decide to open.
- Claude Code reads `AGENTS.md` by itself only when a project has no `CLAUDE.md` or `CLAUDE.local.md`. So no file is created: setting up Claude adds the import to a `CLAUDE.md` that exists, and a commit warns when either file is there and nothing imports `AGENTS.md`. This also covers a file created later. A user setting reads both, but the harness cannot depend on it, and a symlink breaks on Windows.
- The block sits between two HTML comments, the only HTML allowed, so that a project keeps its own `AGENTS.md`.
- Fields are a string or a list of one line strings. A richer schema would not fit every stack.
- The project file groups fields as the block shows them: `project`, `architecture`, `rules`, then `commands`. The core says the group of each field, and the script keeps the file in that order, so it reads at a glance and commands stay the same.
- The script writes short lists on one line, following the width and indentation of a `biome.json` when there is one, so that its output does not fail the lint.
- The generated file is committed, so it reads without running anything.
- An absent field is pending; an empty one means the user has nothing to say. No separate state.
- Commands move into the project file and still run with `sh`, which the hook already needs.
- No migration script: old files are free text, which the sync skill can read and a script cannot.
- The core rules are sealed by rendering: editing them in the block is reported.

## Components

### context-store

- Responsibility: the only code that reads, validates, writes and renders the sources.
- Interface: a command with `next`, `set`, `add`, `remove`, `render` and `verify`; it replaces the interview script.
- Dependencies: `.scaiffold/config/core.json`, `.scaiffold/project.json`, `AGENTS.md`.

### context-checks

- Responsibility: report an outdated block and a missing import, run the commands and keep the stray Markdown rule.
- Interface: the existing commit and `check.mjs` output. The checks on context files and `paths.json` are removed, and `markdown.json` moves into the core, with additions in the project file.
- Dependencies: context-store.

### workflow-gate

- Responsibility: check the preconditions of building, finishing and archiving.
- Interface: unchanged commands; `archive` checks the same as `finish`.
- Dependencies: context-store, the OpenSpec CLI.

### installer

- Responsibility: create a blank project file, render the block and import it in an existing `CLAUDE.md`, keeping what is there.
- Interface: unchanged command line; the tool setup script adds the import, so that adding Claude later does it too.
- Dependencies: context-store.

### context-skills

- Responsibility: hold the conversation; never edit the sources or the block directly.
- Interface: `/scaiffold-setup`, `/scaiffold-finish`, `/scaiffold-explain`, `/scaiffold-sync`, and the OpenSpec config.
- Dependencies: context-store, workflow-gate.

## Security Impact

- Entries are external input: they are validated as single lines and cannot add headings or close the block.
- Project commands run on every commit, as `commands.sh` does today. The skills show each command and write it only after approval.
- The explain and sync skills read the code, so they must not show or record secrets.
- No new dependency.

## Risks / Trade-offs

- [150 lines fills up] → the script says so; rules by path, the next change, move most rules out.
- [Hand edits to the block are lost when rendering] → the warning comes first and names the script.
- [Claude Code older than 2.1.277 reads no `AGENTS.md`, and some setups need 2.1.281] → the `README.md` states the minimum version.
- [Codex stops reading instructions past 32 KiB by default] → a full block of long entries comes close; the usual one is far smaller.
- [JSON is harder to edit by hand] → the script and the sync skill are the way in.
- [Installed projects must migrate by hand] → the changelog lists the steps.

## Open Questions

- Whether Copilot CLI reads `AGENTS.md`: the documentation checked does not say. Verify it while testing the installer.
