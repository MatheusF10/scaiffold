<div align="center">

<img src="docs/banner.svg" alt="scaiffold banner" width="100%" />

<br />

# ✨ scaiffold ✨

**A language-agnostic base for agentic software development.** 🤖🏗️

[![Node](https://img.shields.io/node/v/scaiffold?style=for-the-badge&logo=nodedotjs&logoColor=white&label=Node.js&color=5FA04E)](https://nodejs.org)
[![Git](https://img.shields.io/badge/Git-hooks-F05032?style=for-the-badge&logo=git&logoColor=white)](https://git-scm.com)
[![Claude Code](https://img.shields.io/badge/Claude-Code-D97757?style=for-the-badge&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![Codex](https://img.shields.io/badge/OpenAI-Codex-000000?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/codex/)
[![Copilot](https://img.shields.io/badge/GitHub-Copilot-24292F?style=for-the-badge&logo=github&logoColor=white)](https://github.com/features/copilot)
[![OpenSpec](https://img.shields.io/badge/Spec--Driven-OpenSpec-8A2BE2?style=for-the-badge)](https://github.com/Fission-AI/OpenSpec)

[💡 Why](#-why-scaiffold) •
[🚀 Quick start](#-quick-start) •
[🔁 Workflow](#-workflow) •
[🛡️ Checks](#️-checks) •
[📁 Structure](#-structure) •
[⬆️ Upgrading](CHANGELOG.md)

</div>

---

scaiffold is an installer that adds a way of working with AI coding agents to your project, new or existing. It works with Claude Code, Codex and GitHub Copilot, on any stack: your agent reads project knowledge when it needs it, designs before it writes code, and every commit is checked.

## 💡 Why scaiffold

Agents write code fast, but they forget the project between sessions, start coding before the problem is understood and leave documentation behind. scaiffold answers each of these with files and checks that live in your repository:

- **Context that lasts:** architecture and rules are written once and read on demand.
- **Decisions before code:** each change starts as a spec that you review.
- **Feedback from tools:** every commit reports what is out of date or broken.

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

You need **Node.js** (the minimum version is in the badge above) and **Git**. In your project folder, run the command for your AI coding tool:

```bash
npx scaiffold --claude
npx scaiffold --codex
npx scaiffold --copilot
```

Then open your AI tool and run `/scaiffold-setup`. It asks one question at a time and fills in `AGENTS.md`, the context files and the commit checks. 🪄

Start your first change with `/scaiffold-design your idea`.

### ⚙️ Installer options

- Add `--ci` to also run the checks on GitHub Actions, for example `npx scaiffold --claude --ci`. You can add it later by running the command again.
- You can use more than one tool in the same project: run the command for each.
- Existing files are never overwritten.
- Cloned a project that already uses scaiffold? Run the command for your tool once. It installs the dependencies, generates the tool entries and enables the hook.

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

### 🔄 Generated files

The skills and agents in the tool folders are generated copies. Edit the sources in `.scaiffold/`, then update every tool already set up (also after a pull):

```bash
node .scaiffold/scripts/cli/setup.mjs
```

## ⬆️ Upgrading

Moving to a new major version? Follow the upgrade steps in the [changelog](CHANGELOG.md).

## 🤝 Contributing

To change scaiffold itself, see [CONTRIBUTING.md](CONTRIBUTING.md).

---

<div align="center">

Made with 💜, ☕ and a few good specs.

<sub>⭐ If you like it, leave a star!</sub>

</div>
