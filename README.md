<div align="center">

<img src="docs/banner.svg" alt="scaiffold banner" width="100%" />

<br />

# ✨ scaiffold ✨

**A language-agnostic base for agentic software development.** 🤖🏗️

[![Node](https://img.shields.io/badge/Node.js-22.20+-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Git](https://img.shields.io/badge/Git-hooks-F05032?style=for-the-badge&logo=git&logoColor=white)](https://git-scm.com)
[![Claude Code](https://img.shields.io/badge/Claude-Code-D97757?style=for-the-badge&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![Codex](https://img.shields.io/badge/OpenAI-Codex-000000?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/codex/)
[![Copilot](https://img.shields.io/badge/GitHub-Copilot-24292F?style=for-the-badge&logo=github&logoColor=white)](https://github.com/features/copilot)
[![OpenSpec](https://img.shields.io/badge/Spec--Driven-OpenSpec-8A2BE2?style=for-the-badge)](https://github.com/Fission-AI/OpenSpec)

[🚀 Quick start](#-quick-start) •
[🔁 Workflow](#-workflow) •
[🛡️ Checks](#️-checks) •
[📁 Structure](#-structure)

</div>

---

## 🌟 Highlights

| | Feature | Details |
| :-: | --- | --- |
| 🧠 | **Project knowledge** | Architecture and rules the agent reads only when needed |
| 🎤 | **Guided setup** | An interview fills in the context and the commit checks; stop and resume |
| 📐 | **Design first** | Spec-driven changes with OpenSpec, reviewed before any code exists |
| 🛡️ | **Checks on commit** | Loud warnings about documentation, specs and your commands; new secrets are rejected |
| 🧩 | **Language agnostic** | Works with any stack; your project root stays yours |
| 🤝 | **Safe to install** | Existing files are never overwritten |

## 🚀 Quick start

You need **Node.js 22.20+** and **Git**. In your project folder, run the command for your AI coding tool:

```bash
npx scaiffold --claude
npx scaiffold --codex
npx scaiffold --copilot
```

Add `--ci` to also run the checks on GitHub Actions, for example `npx scaiffold --claude --ci`. You can add it later by running the command again.

Then open your AI tool and run `/scaiffold-setup`. It asks one question at a time and fills in `AGENTS.md`, the context files and the commit checks. 🪄

You can use more than one tool in the same project: run the command for each.

> 💡 Cloned a project that already uses scaiffold? Run the command for your tool once. It installs the dependencies, generates the tool entries and enables the hook, and keeps your existing files.

The skills and agents in the tool folders are generated copies. Edit the sources in `.scaiffold/`, then update every tool already set up (also after a pull):

```bash
node .scaiffold/scripts/cli/setup.mjs
```

### ⬆️ Upgrading from 1.x

Version 2 moves the scaffold from `.agents/` to `.scaiffold/`, and the installer does not migrate an existing project. In your project folder:

1. Move `context/` and `agents/` (if you have it) from `.agents/` to a new `.scaiffold/` folder.
2. In `AGENTS.md`, replace `.agents/` with `.scaiffold/`.
3. Delete `openspec/config.yaml` so that the new one is installed. If you customised it, keep a copy and merge your changes afterwards.
4. Delete the `scaiffold-*` folders in `.agents/skills/`, run `git config --unset core.hooksPath`, then run `npx scaiffold@latest` with the flag for your tool.
5. Copy your project commands from `.agents/hooks/pre-commit` to `.scaiffold/hooks/commands.sh`, replacing the `_Pending: commands_` line.
6. Delete `config/`, `hooks/`, `scripts/`, `node_modules/` and the `package*.json` files from `.agents/`.

### ⬆️ Upgrading from 2.x

Version 3 warns instead of rejecting commits. The installer never overwrites files, so an existing project keeps rejecting them until you do this:

1. Create `.scaiffold/hooks/commands.sh` with your project commands: the lines at the end of `.scaiffold/hooks/pre-commit`.
2. Delete `.scaiffold/hooks/pre-commit`, `.scaiffold/scripts/`, `.scaiffold/skills/scaiffold-setup/` and `.github/workflows/scaiffold.yml`. Keep a copy of anything you changed in them, such as your own checks or workflow steps, and add it back afterwards. Your own checks now go in `.scaiffold/scripts/commit/rules/`.
3. Run `npx scaiffold@latest` with the flag for your tool, plus `--ci` if you want the workflow back.
4. In `AGENTS.md`, tell agents to report every warning of a commit. In `.scaiffold/context/RULES.md`, point to `.scaiffold/hooks/commands.sh` for the commands.

## 🔁 Workflow

Quality comes from designing before coding and from checks that tools run.

```mermaid
flowchart LR
    A[📐 /scaiffold-design] --> B{👀 Review<br/>the design}
    B --> C[🔨 /scaiffold-build]
    C --> D{🔎 Review<br/>the code}
    D --> E[📦 /scaiffold-finish]
```

| Command | What it does |
| --- | --- |
| 🎤 `/scaiffold-setup` | Sets up the project context, rules and checks |
| 📐 `/scaiffold-design your idea` | Describes the change and its components |
| 🔨 `/scaiffold-build` | Builds one component at a time, with tests |
| 📦 `/scaiffold-finish` | Updates specs and component documents, then archives |
| 🤖 `/scaiffold-agent` | Creates or changes a development agent |

> 🙋 The two reviews are yours. Reviewing the design is the most important step, and the commit checks do not replace reviewing the code. Small fixes do not need a proposal.

## 🛡️ Checks

A commit is rejected only when it **adds** a common secret format or a `.env` file (`.env.example`, `.env.sample` and `.env.template` are allowed).

Everything else lets the commit through and ends it with a warning block that comes back until you fix it:

- 📄 documentation is out of sync
- 📏 a context file passes 150 lines, has a table or HTML, or sits in a nested folder
- 🗒️ a new Markdown file appears outside the expected places (allow more in `.scaiffold/config/markdown.json`)
- 💥 a project command in `.scaiffold/hooks/commands.sh` fails (build, lint, types, tests, vulnerability scans)
- 📐 a spec is invalid
- 🔐 the repository already held a secret or a `.env` file
- 🔄 a generated skill or agent differs from its source

> ⚠️ Broken code can now be committed and merged. Your review is the barrier. Where you need a hard one, run `sh .scaiffold/hooks/pre-commit --strict`, which fails on any warning. Some Git interfaces hide the output of a successful commit.

Security is part of the workflow: `RULES.md` starts with baseline rules, the setup picks code and dependency scanners to run on each commit, every design states its security impact, and the build step checks against them before your review.

Building and archiving a change also pass through `.scaiffold/scripts/cli/gate.mjs`, which stops on unfinished setup, invalid or incomplete changes, unchecked tasks, spec scenarios that no test names (`Scenario: <name>`) and undocumented components.

With `--ci`, the installer also adds `.github/workflows/scaiffold.yml`, which runs the same checks on GitHub: warnings become annotations, and only a new secret fails the job. Without it, nothing checks a commit that skipped the local hook.

Every message says how to fix it, so you can hand the output to your agent.

If your project already uses another hooks folder (Husky, for example), it is kept: call `.scaiffold/hooks/pre-commit` from there.

## 📁 Structure

```text
your-project/
├── 🗺️ AGENTS.md          # map for agents
├── 🤖 .scaiffold/
│   ├── context/          # 🧠 architecture and rules (edit these)
│   ├── skills/           # 🛠️ the scaiffold skills
│   ├── agents/           # 🧑‍💻 your agents, created with /scaiffold-agent
│   ├── scripts/          # ⚙️ setup, interview and checks
│   ├── config/           # 📋 interview questions and document paths
│   ├── hooks/            # 🛡️ commit hook and your project commands
│   └── package.json      # 📦 tools, such as OpenSpec
├── 📐 openspec/          # specs and changes
├── ✨ .agents/           # generated for Codex (skills only, no agents)
├── ✨ .claude/           # generated for Claude Code
└── ✨ .github/           # generated for GitHub Copilot
```

The installer lives in `bin/`, only in this repository. When changing scaiffold itself, run `npm install` once, then `npm run fix` to format and lint. Commit messages follow [Conventional Commits](https://www.conventionalcommits.org), which decide the next release; a `commit-msg` hook checks them.

The checks of this repository live in `.github/pipelines/`, and the GitHub workflows only call them. They run on pull requests and pushes to `master`; run them by hand with `sh .github/pipelines/validate.sh`.

---

<div align="center">

Made with 💜, ☕ and a few good specs.

<sub>⭐ If you like it, leave a star!</sub>

</div>
