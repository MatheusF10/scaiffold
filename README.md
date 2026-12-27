<div align="center">

<img src="docs/banner.svg" alt="scaiffold" width="100%" />

# scaiffold

**A language-agnostic harness for AI coding agents.**

[![npm](https://img.shields.io/npm/v/scaiffold)](https://www.npmjs.com/package/scaiffold)
[![Node.js](https://img.shields.io/node/v/scaiffold)](https://nodejs.org)

</div>

scaiffold adds a structured way of working with AI coding agents to a new or existing project. It works with Claude Code, Codex and GitHub Copilot on any stack:

- **Persistent project knowledge:** what the project is and its rules are written once and loaded by your agent through `AGENTS.md`.
- **Design before code:** each change starts as a spec, built on [OpenSpec](https://github.com/Fission-AI/OpenSpec), that you review.
- **Checks on every commit:** out-of-date documentation, invalid specs and failing project commands are reported, and new secrets are rejected.

## Requirements

- Node.js 22.20.0 or later
- Git
- One of Claude Code, Codex or GitHub Copilot

Claude Code must be version 2.1.277 or later (2.1.281 on Amazon Bedrock or with telemetry off), because older versions do not read `AGENTS.md`.

## Installation

In your project folder, run the command for your AI coding tool:

```bash
npx scaiffold --claude
npx scaiffold --codex
npx scaiffold --copilot
```

| Option | Effect |
| --- | --- |
| `--claude`, `--codex`, `--copilot` | The tool to set up. To use more than one, run the command for each |
| `--ci` | Also runs the commit checks on GitHub Actions. It can be added later |

The installer never overwrites existing files. It creates a Git repository if there is none, and if you have a `CLAUDE.md`, makes it import `AGENTS.md`.

After cloning a project that already uses scaiffold, run the command for your tool once. It installs the dependencies, generates the tool entries and enables the commit hook.

## Getting started

1. Open your AI tool and run `/scaiffold-setup`. It asks one question at a time and fills in the project knowledge and the commit checks. You can stop and resume.
2. Start a change with `/scaiffold-design your idea` and review the design.
3. Run `/scaiffold-build` and review the code.
4. Run `/scaiffold-finish`.

Small fixes do not need a design. The commit checks do not replace your review.

## Commands

| Command | Description |
| --- | --- |
| `/scaiffold-setup` | Sets up the project knowledge, rules and checks |
| `/scaiffold-design <idea>` | Describes a change and its components |
| `/scaiffold-build` | Builds one component at a time, with tests |
| `/scaiffold-finish` | Updates specs and project knowledge, then archives the change |
| `/scaiffold-explain` | Explains the project from its current code, writing nothing |
| `/scaiffold-sync` | Updates the project knowledge, with your approval |
| `/scaiffold-agent` | Creates or changes a development agent |

## Commit checks

A commit is **rejected** only when it adds a common secret format or a `.env` file (`.env.example`, `.env.sample` and `.env.template` are allowed).

Everything else is a **warning** at the end of the commit output, repeated until fixed:

- The generated block of `AGENTS.md` does not match its sources, or a document names a missing path
- A `CLAUDE.md` or `CLAUDE.local.md` does not import `AGENTS.md`
- A new Markdown file appears outside the expected places (allow more with the `markdown` field)
- A project command fails: build, lint, types, tests or vulnerability scans
- A spec is invalid
- The repository already holds a secret or a `.env` file
- A generated skill or agent differs from its source

> [!IMPORTANT]
> Because warnings do not block the commit, broken code can be committed and merged. For a hard barrier, run `sh .scaiffold/hooks/pre-commit --strict`, which fails on any warning. Some Git interfaces hide the output of a successful commit.

Building and archiving a change also pass through a gate that stops on unfinished setup, invalid or incomplete changes, unchecked tasks and spec scenarios that no test names (`Scenario: <name>`).

With `--ci`, `.github/workflows/scaiffold.yml` runs the commit checks on GitHub: warnings become annotations and only a new secret fails the job. Without it, nothing checks a commit that skipped the local hook.

If your project already uses another hooks folder, such as Husky, it is kept: call `.scaiffold/hooks/pre-commit` from there.

## Project structure

```text
your-project/
├── AGENTS.md          # map for agents, with a generated block
├── .scaiffold/
│   ├── project.json   # what your project is, its rules and commit commands
│   ├── skills/        # the scaiffold skills
│   ├── agents/        # your agents, created with /scaiffold-agent
│   ├── scripts/       # setup, project knowledge and checks
│   ├── config/        # scaiffold core: questions, limits and sealed rules
│   ├── hooks/         # commit hook
│   └── package.json   # tools, such as OpenSpec
├── openspec/          # specs and changes
├── .agents/           # generated for Codex (skills only)
├── .claude/           # generated for Claude Code
└── .github/           # generated for GitHub Copilot
```

The block of `AGENTS.md` between `scaiffold:start` and `scaiffold:end` is generated. Change it with `/scaiffold-sync` or `node .scaiffold/scripts/cli/context.mjs`; the rest of the file is yours.

The skills and agents in the tool folders are generated copies. Edit the sources in `.scaiffold/`, then update the tools already set up (also after a pull):

```bash
node .scaiffold/scripts/cli/setup.mjs
```

## Upgrading

Before moving to a new major version, follow the upgrade steps in the [changelog](CHANGELOG.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).
