# Design

## Context

The hook is a shell script with `set -e`: it stops at the first failure. Project commands are appended to it by the setup interview. `check.mjs` runs every module in `lib/checks/`, including the secret rules, which search the whole index.

## Goals / Non-Goals

**Goals:**

- One place decides what blocks.
- A step that fails never hides the others.

**Non-Goals:**

- Severity settings per project or per rule.

## Decisions

### A Node script runs the hook
`hooks/pre-commit` only calls `scripts/commit/pre-commit.mjs`, which runs the steps and collects findings. Collecting in shell would need temporary files and fragile status handling.

### Commands in their own file
They move to `.scaiffold/hooks/commands.sh`, run with `sh -e`. Wrapping them inside the hook does not work: a shell ignores `set -e` in a subshell on the left of `||`. The first failing command still stops the ones after it.

### Severity comes from the export
The default export of a rule module yields warnings; a `blocking` export yields errors. Rules added by a project therefore warn unless they opt in. A rule that throws in a module with `blocking` rejects the commit; any other becomes a warning.

### New means added by the diff
A match is new when its line is inside an added hunk of `git diff --cached`, so moving a file does not count. A `.env` file is new when it is added, or renamed from a name that was not one.

### The base on GitHub
Nothing is staged there, so the diff is taken against `SCAIFFOLD_BASE`: the base of the pull request or the previous head of the push, fetched with full history. If it cannot be resolved, every match is new.

### Manual commands stay strict
`check.mjs` and the gates keep their exit codes. The runner takes `--strict`, used by the interview `verify` and by the validation pipeline of this repository, which must still fail.

### The workflow is opt-in
Many existing projects have their own pipeline or do not use GitHub. Removing the workflow was rejected: it is the only check of a commit that skipped the hook.

## Components

### secret-guard
- Responsibility: find secrets and `.env` files and split them into new and existing.
- Interface: `commit/rules/security.mjs`, default export for existing, `blocking` for new; reads `SCAIFFOLD_BASE`.
- Dependencies: git.

### warning-report
- Responsibility: format findings for the terminal and for GitHub.
- Interface: `commit/report.mjs`, one function taking blocking errors and warnings.
- Dependencies: none.

### commit-runner
- Responsibility: run secrets, documentation checks, spec validation and commands; set the exit code.
- Interface: `scripts/commit/pre-commit.mjs [--strict]`.
- Dependencies: secret-guard, warning-report, `commit/load-rules.mjs` (rule loading taken from `check.mjs`).

### setup-interview
- Responsibility: write the commands to their file and verify the setup.
- Interface: unchanged; `verify` reports "verified" or "finished with warnings".
- Dependencies: commit-runner.

### installed-guidance
- Responsibility: state the behaviour to agents, CI and users.
- Interface: `AGENTS.md`, the pointer and the `--ci` flag in `bin/`, the CI template, the setup skill, README.
- Dependencies: commit-runner.

## Security Impact

- Access control: the hook and CI stop being a barrier for broken code and failing vulnerability scans. Human review is what remains.
- Sensitive data: new secrets still block locally, and on GitHub only with `--ci`. A secret added and removed within one pull request is not seen on GitHub, as today.
- Inputs: file names and messages are escaped before being written as GitHub annotations, to prevent workflow command injection. The base commit is passed to git as an argument, never through a shell.
- Dependencies: none added.

## Risks / Trade-offs

- [Warnings get ignored] → one block at the end, and agents must report it.
- [Some Git interfaces hide hook output on success] → the annotations on GitHub still show it.
- [Broken code is merged] → accepted; projects that need a barrier can call the runner with `--strict`.
- [A merge brings in an old secret] → it counts as new for that branch and blocks.
- [Old installs end up with both layouts] → migration steps in `CHANGELOG.md`.

## Migration Plan

`CHANGELOG.md`, upgrading from 2.x: move the project commands to `.scaiffold/hooks/commands.sh`, delete the old hook, scripts and CI workflow, run the installer again, move project rules to `scripts/commit/rules/`. Rollback is reverting the release.
