# Rules

Only what the agent cannot infer from the code. Whatever a linter or formatter can enforce is configured in the tool, not written here. When a subject grows, move it to `rules/<subject>.md` and reference it under Details.

## General

- Follow the style of the surrounding code.
- Build from small components with one responsibility and a clear interface. Reuse before creating.
- Comment the code you write: what each file is for, what each function does and why a choice that is not obvious was made. Update the comments when the code changes.
- Do not add dependencies without stating it in the proposal.
- All AI-generated code is reviewed by a human before merge.

## Security

- Never write credentials, tokens or connection strings to the repository.
- Do not use personal or customer data in tests or examples.

_Pending: security_

## Testing

- Every spec scenario has a test.
- Do not disable or weaken a test to make it pass.

_Pending: testing_

## Language and stack

_Pending: standards_

Quality tools: _Pending: quality_

Dependency boundaries: _Pending: boundaries_

Build, lint and test commands are in `.agents/hooks/pre-commit`.

## Details

_None yet. One line per file: link, then when to read it._
