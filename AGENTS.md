# AGENTS.md

## Sources

Edit the scaffold in `src/`, then run `npm run dev`. In `.scaiffold/`, the `scripts/`, `skills/`, `config/`, `hooks/pre-commit` and `package*.json` files are generated from `src/`: never edit them.

`src/template/` is product content: the files of a new project, not instructions for this repository.

Skills are in `src/tool/runtime/skills/` and the agents of this repository in `agents/` under `.scaiffold/`, both named `scaiffold-*`. The copies in tool folders are generated.

<!-- scaiffold:start -->

## How to work

- Behaviour is in `openspec/specs/`: read it before changing it. Work in progress is in `openspec/changes/`.
- Do not read `openspec/changes/archive/` unless asked: it is history, not the current state.
- Workflow: `/scaiffold-design`, human review, `/scaiffold-build`, human review, `/scaiffold-finish`.
- This block is generated. Change `.scaiffold/project.json` with `node .scaiffold/scripts/cli/context.mjs`, never the block.
- Do not create other `.md` files (notes, summaries, plans): work in progress goes to `openspec/changes/`.
- Everything in the repository is written in English.
- Under `.scaiffold/`, edit only your own skills and agents, then run `node .scaiffold/scripts/cli/setup.mjs`.

## Project

- Name: scaiffold
- Purpose: A language-agnostic harness that makes development with AI coding agents structured, organised and safe
- Users: Developers using Claude Code, Codex or GitHub Copilot, and contributors who change scaiffold here
- Stack: Command line installer on npm in JavaScript ES modules, Node.js 22.20.0 or later, no framework; TypeScript 7 is planned

## Architecture

### Structure

- src/template: blank files a new project starts from, never filled with this repository's knowledge
- scripts/build.mjs builds src/ into dist/, the only code published; scripts/dev.mjs generates this scaffold
- The build copies utils into runtime/scripts/lib, so runtime code is tested from a copy

### Main flows

- Release: a push to master runs CI and merging the release pull request publishes to npm

### External integrations

- Git hooks, the npm registry, and GitHub Actions with release-please

## Code

- Code must be clean and readable: clear names, small functions and no clever shortcuts.
- Separate logical steps with a blank line. Never write a long run of statements as one block.
- Follow the style of the surrounding code, unless it goes against the two rules above.
- Build from small components with one responsibility and a clear interface. Reuse before creating.
- Comment what each file and function is for and why a choice that is not obvious was made.
- Do not add dependencies without stating it in the proposal.
- All AI-generated code is reviewed by a human before merge.

### Coding standards

- Commit messages follow Conventional Commits
- Scripts work on Windows, macOS and Linux, with LF line endings
- Never overwrite a file a user's project already has; installed paths need an upgrade path to change
- The scaffold stays language-agnostic: nothing installed assumes the user's stack

### Quality tools

- Biome lints and formats; there is no type checker yet

### Dependency boundaries

- utils imports nothing from tool or template; tool/runtime and tool/cli never import each other's code
- No tool checks these boundaries yet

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

### Project security

- scaiffold collects no user data, and the usage data of the tools it runs is turned off
- Scripts delete only fixed paths inside the project, never one taken from input
- The published package holds only what the installer needs, never this repository's workspace
- Releases use npm trusted publishing: no npm token is stored

### Vulnerability scanners

- npm audit on high severity for dependencies; there is no code scanner yet

## Testing

- Every spec scenario has a test, with `Scenario: <name>` in its name or in a comment.
- Do not disable or weaken a test to make it pass.

### Project testing

- Tests use node:test and sit next to what they test; there is no root test folder
- Tests that need a repository create a temporary one and remove it afterwards

## Commit checks

- Only new secrets and `.env` files reject a commit. Everything else is a warning at the end of the output.
- Report every warning to the user. Never call a commit clean when it has warnings.
- Fix the warnings your change introduced. Do not bypass the checks (`--no-verify`) or weaken them.

<!-- scaiffold:end -->
