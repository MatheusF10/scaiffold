# Proposal

## Why

The installer and the installed scripts share helpers that live inside `runtime/`, so the installer depends on installed code and the layout does not show what is shared.

## What Changes

- Shared helpers move to `src/utils/`. The installer and the installed code move to `src/tool/cli/` and `src/tool/runtime/`. `src/template/` stays.
- The build places the helpers in the installed `scripts/lib/`, so installed projects keep the same paths.
- The project root constant, which only makes sense once installed, moves from `files.mjs` to a new `scripts/lib/root.mjs`.

## Capabilities

### New Capabilities

### Modified Capabilities

No requirement changes: the package holds and installs the same things.

## Components

- `tool-sources` (changed): separates shared helpers, tool and template
- `package-build` (changed): assembles the helpers into the installed code
- `installer` (changed): runs from its new place in the package
- `self-install` (changed): generates from an assembled build
- `pipeline-checks` (changed): follows the new paths

## Impact

- Most files under `src/` move, and `package.json` `bin` changes to `dist/tool/cli/cli.mjs`.
- Tests, check package, CI cache path, `commands.sh`, `.gitattributes`, `CONTRIBUTING.md` and architecture documents.
- Installed projects gain one file, `.scaiffold/scripts/lib/root.mjs`. The command does not change.

## Out of Scope

- Checking dependency boundaries with a tool (next change).
- The TypeScript migration (the change after that).
- Changing what the scripts and skills do.
