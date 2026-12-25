# Architecture

Describes the current state, not the planned one. When a subject grows, move it to `architecture/<subject>.md` and reference it under Details.

## Purpose

scaiffold is a language-agnostic harness for developing with AI, with support for multiple providers: Claude, Codex and Copilot. It makes AI development structured and organised, following the engineering standards defined in the project's initial setup. It centralises the harness information (code style, architecture, rules, guardrails and more), giving greater control over what the AI generates, in an organised and safe way.

## Users

Developers who use an AI coding tool (Claude Code, Codex or GitHub Copilot) in their projects. Contributors use this repository to change scaiffold itself.

## Structure

Sources are in `src/`:
- `utils/`: helpers shared by the installer and the installed scripts.
- `tool/cli/`: the installer.
- `tool/runtime/`: the code installed into projects under `.scaiffold/` (scripts, skills, config, hook). `scripts/` is split into `cli/` (commands), `commit/` (commit checks and their rules) and `lib/` (helpers of the scripts).
- `template/`: the blank files a new project starts from.

`scripts/build.mjs` turns `src/` into `dist/`, the only code published to npm. `scripts/dev.mjs` generates this repository's own scaffold in `.scaiffold/` from a build.

Tests sit next to what they test. Release checks are in `.github/pipelines/`, user documentation in `docs/`, and this project's own specs and changes in `openspec/`.

## Main flows

- Install: `npx scaiffold --claude|--codex|--copilot [--ci]` copies the scaffold without overwriting existing files, installs OpenSpec and enables the hook.
- Setup: `/scaiffold-setup` asks one question at a time and writes the answers into the project's files.
- Change: `/scaiffold-design`, human review, `/scaiffold-build`, human review, `/scaiffold-finish`.
- Commit: checks run on every commit and, with `--ci`, on GitHub. Only new secrets and `.env` files reject it; the rest are warnings.
- Release: a push to `master` runs CI; merging the release pull request publishes to npm.

## External integrations

- Git: the commit hooks.
- npm registry: distributes scaiffold and the tools it installs.
- Every tool listed in `package.json` and in the scaffold's own `package.json`, such as Biome and OpenSpec (`@fission-ai/openspec`, for specs and changes).
- The AI tools it is used with (Claude Code, Codex and GitHub Copilot): they run the generated skills and agents.
- GitHub: Actions runs CI, release-please creates releases, and npm trusted publishing publishes the package.

## Details

- [tool-sources](architecture/tool-sources.md): read when moving or adding a published file.
- [package-build](architecture/package-build.md): read when changing what goes into `dist/`.
- [installer](architecture/installer.md): read when changing what is installed or how.
- [self-install](architecture/self-install.md): read when changing how this repository's scaffold is generated.
- [pipeline-checks](architecture/pipeline-checks.md): read when changing CI, release or the package check.
