# Design

## Context

`src/runtime/scripts/lib/` holds `files.mjs` and `tools.mjs`, which the installer, build, self-install and package check also import. Installed scripts import them as `../lib/<name>.mjs`, and existing projects have them at that path.

## Goals / Non-Goals

**Goals:** shared code in one place outside the tool, with the same installed paths and no import rewriting.

**Non-Goals:** those in the proposal.

## Decisions

### Layout

- `src/utils/`: `files.mjs`, `tools.mjs`. Imports nothing outside itself.
- `src/tool/cli/`, `src/tool/runtime/`: as `cli/` and `runtime/` today.
- `src/template/`: unchanged.

### The build assembles, it does not rewrite

`build` copies `src/` and also copies `utils/` into `tool/runtime/scripts/lib/` of the output. Installed scripts keep importing `../lib/files.mjs`, which is correct where they run. The installer imports `../../utils/files.mjs`, correct in both `src/` and `dist/`.

Rewriting imports during the build was rejected: it needs parsing and makes source and package differ. Node subpath imports (`#utils/*`) were rejected: `runtime/package.json` would become the package scope of the sources and need a different map than the installed one.

### One assembly for every consumer

`build(root, target)` is the only place that knows where the helpers go. Self-install and the package check build into a temporary folder and read from it, instead of repeating the mapping.

### The project root leaves the helpers

`ROOT` is computed from the installed location, so it is wrong from `src/utils/`. It moves to `tool/runtime/scripts/lib/root.mjs`.

### Tests run the assembled code

Runtime sources cannot run directly from `src/`. Their tests already run them in a temporary repository, whose fixture now also copies `utils/`. The installer tests install from a temporary build.

## Components

### tool-sources
- Responsibility: hold every published file once, with its tests beside it.
- Interface: the layout above.
- Dependencies: none.

### package-build
- Responsibility: turn `src/` into the published shape.
- Interface: `npm run build`, and `build(root, target)` with `target` defaulting to `dist/`.
- Dependencies: tool-sources.

### installer
- Responsibility: unchanged.
- Interface: unchanged command; `bin` is `dist/tool/cli/cli.mjs`.
- Dependencies: tool-sources, package-build.

### self-install
- Responsibility: unchanged.
- Interface: unchanged commands; reads from a temporary build.
- Dependencies: package-build.

### pipeline-checks
- Responsibility: unchanged.
- Interface: the expected package contents come from a temporary build.
- Dependencies: package-build.

## Security Impact

No new inputs, access, sensitive data or dependencies. Temporary folders are created by the system call for unique folders, and only those and `dist/` are deleted: no path comes from input.

## Risks / Trade-offs

- Editors cannot follow `../lib/files.mjs` from a runtime source → accepted until the TypeScript change, which can declare both folders as one for resolution.
- A project installed before keeps its old `files.mjs`, which also exports `ROOT`, and its old scripts → they keep working together; upgrading replaces both.

## Migration Plan

Move with `git mv`. No migration for users. Reverting the commit restores the old layout.
