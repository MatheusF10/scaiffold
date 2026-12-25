# Tasks

## 1. secret-guard

- [x] 1.1 Add `npm test` with `node:test`, a temporary repository helper next to the tests, and run it in `validate.sh`; verify it passes there
- [x] 1.2 Split `security.mjs` into new and existing findings; tests: `Scenario: Commit adds a secret`, `Scenario: Commit adds an env file`, `Scenario: Repository already holds a secret`, and a moved file does not count
- [x] 1.3 Support `SCAIFFOLD_BASE`; tests: `Scenario: Pull request adds a secret`, `Scenario: Base cannot be resolved`

## 2. warning-report

- [x] 2.1 Write `commit/report.mjs` for the terminal; tests: `Scenario: Commit with warnings`, `Scenario: Commit without warnings`
- [x] 2.2 Add annotations and job summary with escaping; tests: `Scenario: Pull request with warnings`, and a file name with `%` and a newline cannot inject a command

## 3. commit-runner

- [x] 3.1 Move rule loading to `commit/load-rules.mjs`; verify `check.mjs` output and exit code are unchanged
- [x] 3.2 Write `scripts/commit/pre-commit.mjs`, reduce the hook to calling it, add `hooks/commands.sh` to `template.mjs` and `package.json` files; tests: `Scenario: Project command fails`, `Scenario: Several steps fail`, `Scenario: Secret scan cannot run`
- [x] 3.3 Add `--strict` and use it in `validate.sh`; test: `Scenario: Strict run with a warning`

## 4. setup-interview

- [x] 4.1 Point the `commands` marker to `hooks/commands.sh` and make `verify` use strict mode; tests: the answer lands in that file and `verify` reports warnings
- [x] 4.2 Update the setup skill; verify with `node .scaiffold/scripts/cli/setup.mjs claude` that the copy matches

## 5. installed-guidance

- [x] 5.1 Add to `AGENTS.md` and the pointer in `cli.mjs`: report every warning, never call a commit clean when it has warnings, fix those the change introduced; verify both texts in a fresh install
- [ ] 5.2 Set `fetch-depth: 0` and `SCAIFFOLD_BASE` in the CI template; verify on a test pull request that warnings annotate and a new secret fails
- [x] 5.4 Add the workflow only with `--ci`; tests: `Scenario: Install with the CI flag`, `Scenario: Install without the CI flag`
- [x] 5.3 Update the README (checks, highlights, upgrading from 2.x); verify by following the upgrade steps on a 2.0.0 install
