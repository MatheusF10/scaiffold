# Spec Delta

## Purpose

Defines which findings reject a commit, which only warn, and how warnings reach the person and the agent.

## ADDED Requirements

### Requirement: New secrets block the commit
The commit MUST be rejected when it adds a line with a recognised secret format or adds a `.env` file that is not an example. The message MUST NOT print the secret.

#### Scenario: Commit adds a secret
- **WHEN** a staged change adds a line with a recognised secret
- **THEN** the commit is rejected, naming the file and line without the value

#### Scenario: Commit adds an env file
- **WHEN** a commit adds `.env`
- **THEN** the commit is rejected

#### Scenario: Secret scan cannot run
- **WHEN** the secret scan fails to run
- **THEN** the commit is rejected

### Requirement: Existing secrets only warn
Secrets and `.env` files the commit does not add MUST be reported as warnings and MUST NOT reject it.

#### Scenario: Repository already holds a secret
- **WHEN** an unrelated change is committed in a repository that already tracks a secret
- **THEN** the commit succeeds with a warning naming the file and line

### Requirement: Other findings never block
Documentation checks, spec validation and project commands MUST NOT reject a commit. Every step MUST run even when an earlier one fails.

#### Scenario: Project command fails
- **WHEN** a project command exits with an error
- **THEN** the commit succeeds with a warning

#### Scenario: Several steps fail
- **WHEN** a documentation check and a project command both fail
- **THEN** both are in the report

### Requirement: Warnings are prominent
Warnings MUST be shown together in one delimited block after all other output, with their count and how to fix each. They MUST repeat on every commit until fixed.

#### Scenario: Commit with warnings
- **WHEN** a commit has warnings
- **THEN** the last output is the block with the count and every warning

#### Scenario: Commit without warnings
- **WHEN** a commit has no findings
- **THEN** no warning block is printed

### Requirement: Strict mode
The checks MUST offer a strict mode that fails on any warning, for callers that need a pass or fail answer.

#### Scenario: Strict run with a warning
- **WHEN** the checks run in strict mode and one warning exists
- **THEN** they exit with an error

### Requirement: GitHub workflow is optional
The installer MUST add the GitHub workflow only when `--ci` is given, and MUST NOT overwrite a workflow the project has.

#### Scenario: Install with the CI flag
- **WHEN** the scaffold is installed with `--ci`
- **THEN** the workflow is added

#### Scenario: Install without the CI flag
- **WHEN** the scaffold is installed without `--ci`
- **THEN** no workflow is added

### Requirement: Checks on GitHub
On GitHub, warnings MUST appear as annotations and in the job summary. A secret added since the base of the pull request or push MUST fail the job.

#### Scenario: Pull request with warnings
- **WHEN** the workflow finds warnings and no new secret
- **THEN** the job succeeds and shows them as annotations

#### Scenario: Pull request adds a secret
- **WHEN** a commit of the pull request adds a secret that is still there
- **THEN** the job fails

#### Scenario: Base cannot be resolved
- **WHEN** the base commit is not available
- **THEN** every secret counts as new
