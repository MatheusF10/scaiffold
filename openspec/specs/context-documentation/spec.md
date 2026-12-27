# context-documentation Specification

## Purpose

Define how a project's knowledge is stored, written, shown and explained, so that it stays small and predictable as the project grows.

## Requirements

### Requirement: AGENTS.md is generated from two sources
The knowledge block of `AGENTS.md` SHALL be rendered from the core owned by scaiffold and the file owned by the project. Rendering MUST NOT change text outside the block.

#### Scenario: Block is rendered
- **WHEN** a field of the project file is set
- **THEN** the block shows its value with the core rules

#### Scenario: Own text is kept
- **WHEN** `AGENTS.md` has text outside the block and it is rendered again
- **THEN** that text is unchanged

### Requirement: Every tool loads the block
In a project with `CLAUDE.md`, setting up Claude Code SHALL make it import `AGENTS.md`, without changing its text or adding the import twice. It MUST NOT create the file.

#### Scenario: Project with its own CLAUDE.md
- **WHEN** Claude Code is set up in a project that has a `CLAUDE.md`
- **THEN** the file keeps its text and imports `AGENTS.md`

#### Scenario: Project without CLAUDE.md
- **WHEN** Claude Code is set up in a project without one
- **THEN** no `CLAUDE.md` is created

#### Scenario: Import is missing
- **WHEN** `CLAUDE.md` or `CLAUDE.local.md` exists and neither imports `AGENTS.md`
- **THEN** the commit succeeds with a warning that says to add the import

### Requirement: Entries are validated when written
The script SHALL refuse an unknown field, a multiline or code entry, an entry over 200 characters and a change that makes the block pass 150 lines. A refused change MUST leave the files unchanged.

#### Scenario: Invalid entry is refused
- **WHEN** an entry holds code, is too long or names an unknown field
- **THEN** the script fails with the reason and no file changes

#### Scenario: Block is full
- **WHEN** a new entry would make the block pass 150 lines
- **THEN** the script fails and asks to shorten the entries

### Requirement: An outdated block is reported
A commit SHALL warn when the block does not match its sources.

#### Scenario: Block edited by hand
- **WHEN** the block was changed without the script
- **THEN** the commit succeeds with a warning that names the command to run

### Requirement: Commit commands come from the project file
A commit SHALL run the commands of the project file in order and report the first that fails as a warning.

#### Scenario: Command fails
- **WHEN** a command of the project file fails
- **THEN** the commit succeeds with a warning and the later commands do not run

### Requirement: Setup progress is the project file
A question SHALL be pending while its field is absent from the project file.

#### Scenario: Pending question blocks building
- **WHEN** a field is absent and a change is about to be built
- **THEN** the gate refuses and says to run the setup

### Requirement: Archiving needs no component documents
The gates and the OpenSpec config MUST NOT require other knowledge files.

#### Scenario: Archive without component documents
- **WHEN** a finished change with new components is archived
- **THEN** the change is archived without any document for them

### Requirement: The project can be explained and synchronised
The scaffold SHALL provide a skill that explains the project and writes nothing, and a skill that proposes entry changes and writes only those the user approves, through the script.

#### Scenario: Skills are installed
- **WHEN** the scaffold is installed
- **THEN** the project has both skills with those instructions
