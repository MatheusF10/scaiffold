# Tasks

## 1. tool-sources

- [x] 1.1 Move the installer to `src/cli/` and the tool-owned part of `.scaiffold/` to `src/runtime/` with `git mv`
- [x] 1.2 Copy the blank `AGENTS.md`, context files, `commands.sh` and `openspec/config.yaml` to `src/template/`
- [x] 1.3 Update imports, the test helper, `npm test` globs and `.gitattributes`; verify all tests pass

## 2. package-build

- [x] 2.1 Write `scripts/build.mjs` and add `build` and `prepack`; tests: `Scenario: Test files stay out`, `Scenario: Removed source`, `Scenario: Repository documentation stays out`
- [x] 2.2 Point `package.json` `bin` and `files` to `dist/` and ignore it in Git; test: `Scenario: Package is built`

## 3. installer

- [x] 3.1 Move the copy step to `template.mjs` and read from `runtime/` and `template/`; tests: `Scenario: Install in an empty project`, `Scenario: Existing files are kept`
- [x] 3.2 Install the packed tarball in an empty folder and compare the file list with the 3.0 install

## 4. self-install

- [x] 4.1 Write `scripts/dev.mjs` and `npm run dev`, and ignore the generated paths; tests: `Scenario: Fresh clone is prepared`, `Scenario: Source is removed`, `Scenario: Project files survive`
- [x] 4.2 Add `--check` and call it from `commands.sh`; test: `Scenario: Generated copy is outdated`

## 5. pipeline-checks

- [x] 5.1 Run self-install and build in `validate.sh`, and update the CI cache paths and syntax check
- [x] 5.2 Make the package check reject any path outside the allowed ones, and verify the release workflow publishes the build
- [x] 5.3 Update the root `AGENTS.md` and contributor docs with the layout and `npm run dev`; verify by following them in a fresh clone
