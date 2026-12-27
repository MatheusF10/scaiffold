# Changelog

## Upgrading from 3.x

The next version keeps the project knowledge in `.scaiffold/project.json` and generates a block of `AGENTS.md` from it. The installer never overwrites files, so an existing project has to do this:

1. Delete `.scaiffold/scripts/`, `.scaiffold/config/`, `.scaiffold/hooks/pre-commit`, `.scaiffold/skills/scaiffold-*/` and `.github/workflows/scaiffold.yml`. Keep a copy of anything you changed in them.
2. Run `npx scaiffold@latest` with the flag for your tool, plus `--ci` if you want the workflow back.
3. In `openspec/config.yaml`, remove the `archive` guidance and point the `context` and `apply` entries to `AGENTS.md`.
4. In `AGENTS.md`, delete your old project, context convention and checks sections, which the block replaces.
5. Run `/scaiffold-sync` in your AI tool: it proposes entries from `.scaiffold/context/` and `.scaiffold/hooks/commands.sh`.
6. Delete `.scaiffold/context/` and `.scaiffold/hooks/commands.sh`.

## [4.0.0](https://github.com/MatheusF10/scaiffold/compare/v3.0.0...v4.0.0) (2026-12-27)


### ⚠ BREAKING CHANGES

* ARCHITECTURE.md, RULES.md, the context folders, questions.json, paths.json, commands.sh and the _Pending_ markers are replaced. Installed projects keep their files and move by hand, following the upgrade steps in CHANGELOG.md.

### Features

* generate the project context from one project file ([f0810c4](https://github.com/MatheusF10/scaiffold/commit/f0810c4766955bc1d6700aa9813fdf09e0884c69))

## [3.0.0](https://github.com/MatheusF10/scaiffold/compare/v2.0.0...v3.0.0) (2026-12-25)


### Upgrading from 2.x

Version 3 warns instead of rejecting commits. The installer never overwrites files, so an existing project keeps rejecting them until you do this:

1. Create `.scaiffold/hooks/commands.sh` with your project commands: the lines at the end of `.scaiffold/hooks/pre-commit`.
2. Delete `.scaiffold/hooks/pre-commit`, `.scaiffold/scripts/`, `.scaiffold/skills/scaiffold-setup/` and `.github/workflows/scaiffold.yml`. Keep a copy of anything you changed in them, such as your own checks or workflow steps, and add it back afterwards. Your own checks now go in `.scaiffold/scripts/commit/rules/`.
3. Run `npx scaiffold@latest` with the flag for your tool, plus `--ci` if you want the workflow back.
4. In `AGENTS.md`, tell agents to report every warning of a commit. In `.scaiffold/context/RULES.md`, point to `.scaiffold/hooks/commands.sh` for the commands.

### ⚠ BREAKING CHANGES

* warn instead of block on commit checks

### Features

* warn instead of block on commit checks ([c835a09](https://github.com/MatheusF10/scaiffold/commit/c835a091fc9752a4fd43cf6737ddc542d8577205))


### Bug Fixes

* make the git hooks executable ([858004a](https://github.com/MatheusF10/scaiffold/commit/858004a5892ab03f5342d9c5581f7bab3edb34e1))

## [2.0.0](https://github.com/MatheusF10/scaiffold/compare/v1.0.0...v2.0.0) (2026-12-24)


### Upgrading from 1.x

Version 2 moves the scaffold from `.agents/` to `.scaiffold/`, and the installer does not migrate an existing project. In your project folder:

1. Move `context/` and `agents/` (if you have it) from `.agents/` to a new `.scaiffold/` folder.
2. In `AGENTS.md`, replace `.agents/` with `.scaiffold/`.
3. Delete `openspec/config.yaml` so that the new one is installed. If you customised it, keep a copy and merge your changes afterwards.
4. Delete the `scaiffold-*` folders in `.agents/skills/`, run `git config --unset core.hooksPath`, then run `npx scaiffold@latest` with the flag for your tool.
5. Copy your project commands from `.agents/hooks/pre-commit` to `.scaiffold/hooks/commands.sh`, replacing the `_Pending: commands_` line.
6. Delete `config/`, `hooks/`, `scripts/`, `node_modules/` and the `package*.json` files from `.agents/`.

### ⚠ BREAKING CHANGES

* move the scaffold to .scaiffold and support Codex and Copilot

### Features

* move the scaffold to .scaiffold and support Codex and Copilot ([bd9f5e8](https://github.com/MatheusF10/scaiffold/commit/bd9f5e8cb9bd362b058a8a18d5d08397bb51ef3f))
