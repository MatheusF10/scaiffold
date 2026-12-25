# package-distribution Specification

## Purpose

Define what the published package holds and what installing it puts in a project.

## Requirements

### Requirement: The package holds only built content
The published package SHALL hold only the build output and the files npm always includes, plus the README banner. The build MUST NOT take any file from this repository's own workspace.

#### Scenario: Package is built
- **WHEN** the package is packed from a clean clone
- **THEN** it holds the installer, the installed code and the blank template

#### Scenario: Test files stay out
- **WHEN** the sources hold tests and test helpers
- **THEN** none of them is in the package

#### Scenario: Repository documentation stays out
- **WHEN** this repository's `AGENTS.md`, context files or commands have been filled in
- **THEN** the package still holds the blank versions

#### Scenario: Removed source
- **WHEN** a source file is removed and the package is built again
- **THEN** the file is no longer in the build output

### Requirement: Installed files keep their paths
Installing SHALL put each file at the same path in the project as before, and MUST NOT overwrite a file the project already has.

#### Scenario: Install in an empty project
- **WHEN** the scaffold is installed in an empty folder
- **THEN** the scripts, skills, hook, config and blank template are at their paths under the project

#### Scenario: Existing files are kept
- **WHEN** the project already has a file that differs from the scaffold's
- **THEN** the file is unchanged and reported
