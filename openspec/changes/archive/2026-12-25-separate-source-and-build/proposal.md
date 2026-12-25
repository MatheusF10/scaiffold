# Proposal

## Why

The repository root is both this project's workspace and the template published to npm. Its `AGENTS.md`, context files and commands have to stay blank, so the project cannot document or configure itself.

## What Changes

- Sources move to `src/`, split into the installer (`cli/`), the code installed into projects (`runtime/`) and the blank files a project starts from (`template/`).
- A build generates `dist/`, which is not versioned and is the only code published to npm.
- This repository generates its own scripts, hook, skills and config under `.scaiffold/` from `src/`, with one command. Those copies are not versioned.
- The root `AGENTS.md`, `.scaiffold/context/`, `commands.sh` and `openspec/config.yaml` become this project's own files.
- CI and release build before checking and publishing.
- Contributors must run the new command after cloning, before the hooks work.

## Capabilities

### New Capabilities

- `package-distribution`: what the published package holds and what installing it puts in a project.
- `self-hosting`: how this repository uses its own scaffold.

### Modified Capabilities

## Components

- `tool-sources` (changed): separates installer, installed code and blank template under `src/`
- `package-build` (added): generates the content published to npm
- `installer` (changed): installs from the built layout
- `self-install` (added): generates this repository's scaffold from the sources
- `pipeline-checks` (changed): builds, verifies and publishes the result

## Impact

- Almost every file moves. Open branches will conflict.
- `package.json` `bin` and `files`, `.gitignore`, `.gitattributes`, CI, release, package check, tests and contributor docs.
- Users see no change: same command and same installed paths.

## Out of Scope

- Writing this project's documentation (`/scaiffold-setup`), which follows this change.
- Compiling, bundling or minifying, and new dependencies.
- Changing what the installed scripts and skills do.
- Updating existing installs.
