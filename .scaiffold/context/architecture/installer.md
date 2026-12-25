# installer

## Responsibility

Copy `tool/runtime/` into `.scaiffold/` and `template/` into a project.

## Interface

`npx scaiffold --claude|--codex|--copilot [--ci]`. What is copied is listed in `src/tool/cli/template.mjs`, also used by self-install.

## Constraints

- A file the project already has is never overwritten, only reported when it differs.
- Installed paths are what existing projects use: do not change them without an upgrade path.
