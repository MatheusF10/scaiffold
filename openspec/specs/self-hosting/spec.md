# self-hosting Specification

## Purpose

Define how this repository uses its own scaffold, generated from the sources.

## Requirements

### Requirement: The scaffold of this repository is generated from the sources
One command SHALL generate this repository's scripts, hook, skills and config from `src/` and set up the chosen tool. It MUST NOT change files that belong to the project.

#### Scenario: Fresh clone is prepared
- **WHEN** a contributor runs the command in a fresh clone
- **THEN** the hook is enabled and the tool has the skills

#### Scenario: Source is removed
- **WHEN** a source file is removed and the command runs again
- **THEN** its generated copy is removed

#### Scenario: Project files survive
- **WHEN** the command runs in a repository with its own context, agents and commands
- **THEN** those files are unchanged

### Requirement: Outdated copies are reported
A commit SHALL warn when a generated file differs from its source.

#### Scenario: Generated copy is outdated
- **WHEN** a source changed and the command did not run again
- **THEN** the commit succeeds with a warning that names the command
