# Tasks

## 1. context-store

- [x] 1.1 Add the core file and the blank project file, and render the block; verify with tests for "Scenario: Block is rendered" and "Scenario: Own text is kept"
- [x] 1.2 Write and validate entries; verify with tests for "Scenario: Invalid entry is refused" and "Scenario: Block is full", including an entry that tries to close the block

## 2. context-checks

- [x] 2.1 Report an outdated block and remove the context file checks and their config; verify with a test for "Scenario: Block edited by hand"
- [x] 2.2 Run the commands of the project file; verify with a test for "Scenario: Command fails"
- [x] 2.3 Warn when Claude Code files exist and do not import `AGENTS.md`; verify with a test for "Scenario: Import is missing"

## 3. workflow-gate

- [x] 3.1 Read pending questions from the project file; verify with a test for "Scenario: Pending question blocks building"
- [x] 3.2 Remove the component document check; verify with a test for "Scenario: Archive without component documents"

## 4. installer

- [x] 4.1 Install the blank project file and render the block instead of the templates and pointer; verify with the installer tests, on an empty project and on one with its own `AGENTS.md`
- [x] 4.2 Add the import to an existing `CLAUDE.md` when setting up Claude Code; verify with tests for "Scenario: Project with its own CLAUDE.md" and "Scenario: Project without CLAUDE.md", running setup twice

## 5. context-skills

- [x] 5.1 Make setup and finish use the script, and point the OpenSpec configs to `AGENTS.md`; verify that no skill names a removed file
- [x] 5.2 Add the explain and sync skills; verify with a test for "Scenario: Skills are installed"
- [x] 5.3 Move this repository's knowledge into its project file with the sync skill; verify that the checks give no warnings and the user approved the entries
- [x] 5.4 Update `README.md`, with the minimum Claude Code version, and add the manual upgrade steps to the changelog; verify that every step names an existing command
- [x] 5.5 Run `npm run dev` and `npm test`; verify that both pass and no copy differs
