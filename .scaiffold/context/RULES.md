# Rules

Only what the agent cannot infer from the code. Whatever a linter or formatter can enforce is configured in the tool, not written here. When a subject grows, move it to `rules/<subject>.md` and reference it under Details.

## General

- Code must always be clean and readable: clear names, small functions and no clever shortcuts.
- Separate logical steps with a blank line, such as setup, validation, action and output. Never write a long run of statements as one block.
- Follow the style of the surrounding code, unless it goes against the two rules above.
- Build from small components with one responsibility and a clear interface. Reuse before creating.
- Comment the code you write: what each file is for, what each function does and why a choice that is not obvious was made. Update the comments when the code changes.
- Do not add dependencies without stating it in the proposal.
- All AI-generated code is reviewed by a human before merge.

## Security

- Never write credentials, tokens or connection strings to the repository.
- Do not use personal or customer data in tests or examples.
- Treat all external input as untrusted: validate it where it enters.
- Never build queries, commands, markup or file paths by joining input into strings: use parameters or escaping.
- Check authentication and authorisation on the server for every protected operation, denying by default.
- Do not log secrets or personal data, and do not expose internal details in error messages.
- Use maintained libraries for cryptography, authentication and parsing: do not write your own.
- Add only maintained dependencies, with pinned versions and no known high severity vulnerabilities.
- Do not weaken a security control to make something work: stop and ask.

- scaiffold collects no user data, and the usage data of the tools it runs is turned off.
- The scripts delete only fixed paths inside the project, never one taken from input.
- The published package holds only the files the installer needs, never this repository's own workspace.
- Releases are published with npm trusted publishing: no npm token is stored.

Vulnerability scanners: npm audit checks the dependencies for high severity vulnerabilities. There is no code scanner yet.

## Testing

- Every spec scenario has a test, with `Scenario: <name>` in its name or in a comment.
- Do not disable or weaken a test to make it pass.

- Tests use `node:test` and sit next to what they test; there is no root test folder.
- Tests that need a repository create a temporary one and remove it afterwards.
- `npm test` runs them, and `.github/pipelines/validate.sh` runs them on pull requests and pushes to `master`, together with the other checks.

## Language and stack

- Commit messages follow Conventional Commits.
- Scripts work on Windows, macOS and Linux, with LF line endings.
- Never overwrite a file the user's project already has.
- The scaffold stays language-agnostic: nothing installed assumes the user's stack.

Quality tools: Biome is the linter and formatter. There is no type checker yet; the TypeScript 7 compiler will check types after the migration.

Dependency boundaries:

- `utils/` imports nothing from `tool/` or `template/`.
- `tool/runtime/` imports nothing from `tool/cli/`: installed projects do not have it.
- `tool/cli/` imports shared code from `utils/`, not from `tool/runtime/`.
- Nothing imports code from `template/`: it holds the blank files only.
- No tool checks this yet.

Build, lint and test commands are in `.scaiffold/hooks/commands.sh`.

## Details

_None yet. One line per file: link, then when to read it._
