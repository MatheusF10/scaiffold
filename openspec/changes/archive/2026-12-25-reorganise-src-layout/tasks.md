# Tasks

## 1. tool-sources

- [x] 1.1 Move `cli/` and `runtime/` to `src/tool/` and `files.mjs` and `tools.mjs` to `src/utils/` with `git mv`; verify `git status` shows renames
- [x] 1.2 Add `scripts/lib/root.mjs` with `ROOT`, remove it from `files.mjs`, update the imports, and make the repository fixture copy `utils/` without importing from `lib/`; verify with the runtime tests
- [x] 1.3 Update the test globs in `package.json`, `.gitattributes` and the `.gitignore` comment; verify `npm test` runs the same number of tests as before

## 2. package-build

- [x] 2.1 Give `build` a target and copy `utils/` into the output's `scripts/lib/`; verify with build tests that the helpers are there, without test files, and `Scenario: Package is built`, `Scenario: Test files stay out`, `Scenario: Removed source` pass

## 3. installer

- [x] 3.1 Update the installer's imports and `bin`, and install from a temporary build in its tests; verify `Scenario: Install in an empty project`, checking `scripts/lib/files.mjs`, `tools.mjs` and `root.mjs`
- [x] 3.2 Pack and install in an empty folder; verify the commit checks run there

## 4. self-install

- [x] 4.1 Generate and check from a temporary build, removed afterwards; verify the self-hosting scenario tests and that a change in `src/utils/` is reported by `--check`

## 5. pipeline-checks

- [x] 5.1 Take the expected contents from a temporary build and update the CLI path, CI cache path, `validate.sh` and `commands.sh`; verify with `sh .github/pipelines/validate.sh`
- [x] 5.2 Update `ARCHITECTURE.md`, its component documents, the dependency boundaries in `RULES.md` and `CONTRIBUTING.md`; verify no old `src/cli` or `src/runtime` path remains outside `openspec/changes/`
