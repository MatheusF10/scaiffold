# Design

## Context

Scripts are plain ES modules run without a build, and import each other by relative path. The installer imports helpers from the installed code. This change starts after `warn-instead-of-block` is finished and merged, because both touch the same files.

## Goals / Non-Goals

**Goals:** one source for every published file, a package that cannot pick up workspace files, and unchanged installs.

**Non-Goals:** those in the proposal.

## Decisions

### Layout

- `src/cli/`: `cli.mjs`, `template.mjs`, `ci.yml`.
- `src/runtime/`: mirrors the tool-owned part of `.scaiffold/`: `scripts/`, `skills/`, `config/`, `hooks/pre-commit`, `package.json`, `package-lock.json`.
- `src/template/`: mirrors the root of a new project: `AGENTS.md`, `.scaiffold/context/`, `.scaiffold/hooks/commands.sh`, `openspec/config.yaml`.
- `dist/`: the same three folders, without tests.

`dist/` has the same shape as `src/`, so relative imports work in both without rewriting. A `dist/` shaped like an installed project was rejected: the installer's imports would differ between source and build.

### Build only copies

`scripts/build.mjs` removes `dist/` and copies `src/`. `prepack` runs it, so packing and publishing cannot skip it. It prints nothing on success, so it does not corrupt `npm pack --json`.

### Self-install copies sources, not the package

`scripts/dev.mjs` copies `src/runtime/` into `.scaiffold/` and runs `setup.mjs`. Running the installer was rejected: it never overwrites, so it cannot update copies. Symlinks were rejected because they need extra rights on Windows. Versioned copies were rejected because they drift.

### What this repository owns

Versioned: `AGENTS.md`, `openspec/`, `.scaiffold/context/`, `.scaiffold/agents/`, `.scaiffold/hooks/commands.sh` and `commit-msg`. Generated: the rest of `.scaiffold/`. `config/` is generated because this repository needs no settings of its own.

## Components

### tool-sources
- Responsibility: hold every published file once, with its tests beside it.
- Interface: the `src/` layout above.
- Dependencies: none.

### package-build
- Responsibility: turn `src/` into `dist/`.
- Interface: `npm run build`, also run by `prepack`.
- Dependencies: tool-sources.

### installer
- Responsibility: copy `runtime/` into `.scaiffold/` and `template/` into the project without overwriting.
- Interface: `npx scaiffold --claude|--codex|--copilot [--ci]`. The copy step is a function in `template.mjs`, testable without npm or OpenSpec.
- Dependencies: tool-sources, package-build.

### self-install
- Responsibility: keep this repository's generated files equal to the sources.
- Interface: `npm run dev -- [tool]` to generate, `node scripts/dev.mjs --check` to report differences, called from `commands.sh`.
- Dependencies: tool-sources.

### pipeline-checks
- Responsibility: generate, test, build and verify before publishing.
- Interface: `validate.sh`, `verify-package.sh`, the two workflows.
- Dependencies: package-build, self-install.

## Security Impact

No new inputs, access, sensitive data or dependencies. The package is narrowed to `dist/`, which lowers the risk of publishing workspace files. The build and self-install delete only fixed paths inside the repository, never one taken from input. The package check rejects anything outside the allowed paths.

## Risks / Trade-offs

- Adding a skill or a context template under `src/` warns that the Markdown file is not expected, because `config/` is generated and does not list `src/` → accepted: it warns only on the commit that adds the file, and allowing it would change the config installed in user projects.
- A fresh clone has no hook until `npm run dev` runs → document it; CI always runs it.
- Someone edits a generated copy and loses it → the copies are ignored by Git and `--check` warns first.
- An agent may read `src/template/AGENTS.md` as instructions → the root `AGENTS.md` says it is product content.

## Migration Plan

Move with `git mv` to keep history. No migration for users. Reverting the merge restores the old layout.
