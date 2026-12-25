# Proposal

## Why

The commit checks reject a commit for any problem in the whole repository. In a legacy project this blocks unrelated work on debt that was there before scaiffold.

## What Changes

- **BREAKING**: a commit is no longer rejected when documentation checks, spec validation or project commands fail. It succeeds and ends with a loud warning report.
- **BREAKING**: the installer adds the GitHub workflow only with `--ci`.
- On GitHub the job succeeds and shows the warnings as annotations.
- A commit is still rejected when it adds a secret or a `.env` file. Those already in the repository only warn.
- Agents must report every warning to the user.
- The project commands move from the pre-commit hook to their own file.

## Capabilities

### New Capabilities

- `commit-checks`: what blocks a commit, what only warns and how warnings are shown.

### Modified Capabilities

## Components

- `secret-guard` (changed): tells secrets this commit adds apart from those already there
- `warning-report` (added): presents all warnings at the end, locally and on GitHub
- `commit-runner` (added): runs every step and decides whether the commit is rejected
- `setup-interview` (changed): records commands in their new file and reports warnings on verify
- `installed-guidance` (changed): tells agents, CI and users how warnings work

## Impact

- Hook, check scripts, interview, installer, CI template, `AGENTS.md`, README and the setup skill.
- Existing installs keep blocking until migrated by hand, because the installer never overwrites files.
- Next release is a major version.
- Adds the first tests of this repository, with `node:test` and no new dependencies.

## Out of Scope

- An adoption skill for existing projects.
- Hooks already in `.git/hooks`, and the `name` and `stack` questions with an existing `AGENTS.md`.
- Baselines that tell new lint, type or scanner findings apart from old ones.
- The build, finish and archive gates, which keep blocking.
- Automatic migration of existing installs.
