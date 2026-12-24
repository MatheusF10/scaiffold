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
| 🛡️ | **Checks on commit** | Documentation, specs and your project commands, run by a Git hook |
| 🧩 | **Language agnostic** | Works with any stack; your project root stays yours |
| 🤝 | **Safe to install** | Existing files are never overwritten |

## 🚀 Quick start

You need **Node.js 22.20+** and **Git**. In your project folder, run the command for your AI coding tool:

```bash
npx scaiffold --claude
npx scaiffold --codex
npx scaiffold --copilot
```

Then open your AI tool and run `/scaiffold-setup`. It asks one question at a time and fills in `AGENTS.md`, the context files and the commit checks. 🪄

You can use more than one tool in the same project: run the command for each.

> 💡 Cloned a project that already uses scaiffold? Run the command for your tool once. It installs the dependencies, generates the tool entries and enables the hook, and keeps your existing files.

The skills and agents in the tool folders are generated copies. Edit the sources in `.scaiffold/`, then update every tool already set up (also after a pull):

```bash
node .scaiffold/scripts/setup.mjs
```

### ⬆️ Upgrading from 1.x

Version 2 moves the scaffold from `.agents/` to `.scaiffold/`, and the installer does not migrate an existing project. In your project folder:

1. Move `context/` and `agents/` (if you have it) from `.agents/` to a new `.scaiffold/` folder.
2. In `AGENTS.md`, replace `.agents/` with `.scaiffold/`.
3. Delete `openspec/config.yaml` so that the new one is installed. If you customised it, keep a copy and merge your changes afterwards.
4. Delete the `scaiffold-*` folders in `.agents/skills/`, run `git config --unset core.hooksPath`, then run `npx scaiffold@latest` with the flag for your tool.
5. Copy your project commands from `.agents/hooks/pre-commit` to the end of `.scaiffold/hooks/pre-commit`, replacing the `_Pending: commands_` line.
6. Delete `config/`, `hooks/`, `scripts/`, `node_modules/` and the `package*.json` files from `.agents/`.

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

A commit is rejected when:

- 📄 documentation is out of sync
- 📏 a context file passes 150 lines, has a table or HTML, or sits in a nested folder
- 🗒️ a new Markdown file appears outside the expected places (allow more in `.scaiffold/config/markdown.json`)
- 💥 a project command fails (build, lint, types, tests, vulnerability scans)
- 📐 a spec is invalid
- 🔐 a file in the Git index contains a common secret format, or is a `.env` file (`.env.example`, `.env.sample` and `.env.template` are allowed)
- 🔄 a generated skill or agent differs from its source

Security is part of the workflow: `RULES.md` starts with baseline rules, the setup picks code and dependency scanners to run on each commit, every design states its security impact, and the build step checks against them before your review.

Building and archiving a change also pass through `.scaiffold/scripts/gate.mjs`, which stops on unfinished setup, invalid or incomplete changes, unchecked tasks, spec scenarios that no test names (`Scenario: <name>`) and undocumented components.

The installer also adds `.github/workflows/scaiffold.yml`, which runs the same checks on GitHub.

Every error says how to fix it, so you can hand the output to your agent. Changes that are not staged only raise a warning.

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
│   ├── hooks/            # 🛡️ checks run on every commit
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
