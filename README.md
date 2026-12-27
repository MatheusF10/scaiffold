<div align="center">

<img src="docs/banner.svg" alt="scaiffold banner" width="100%" />

<br />

# ✨ scaiffold ✨

**A language-agnostic harness for AI coding agents.** 🤖🏗️

[![npm](https://img.shields.io/npm/v/scaiffold?style=for-the-badge&logo=npm&logoColor=white&label=npm&color=CB3837)](https://www.npmjs.com/package/scaiffold)
[![Node](https://img.shields.io/node/v/scaiffold?style=for-the-badge&logo=nodedotjs&logoColor=white&label=Node.js&color=5FA04E)](https://nodejs.org)
[![Git](https://img.shields.io/badge/Git-hooks-F05032?style=for-the-badge&logo=git&logoColor=white)](https://git-scm.com)
[![Claude Code](https://img.shields.io/badge/Claude-Code-D97757?style=for-the-badge&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![Codex](https://img.shields.io/badge/OpenAI-Codex-000000?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/codex/)
[![Copilot](https://img.shields.io/badge/GitHub-Copilot-24292F?style=for-the-badge&logo=github&logoColor=white)](https://github.com/features/copilot)
[![OpenSpec](https://img.shields.io/badge/Spec--Driven-OpenSpec-8A2BE2?style=for-the-badge)](https://github.com/Fission-AI/OpenSpec)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

[💡 Why](#-why-scaiffold) •
[🚀 Quick start](#-quick-start) •
[🔁 Workflow](#-workflow) •
[🛡️ Checks](#️-checks) •
[📁 Structure](#-structure) •
[⬆️ Upgrading](CHANGELOG.md)

</div>

---

scaiffold is an installer that adds a way of working with AI coding agents to your project, new or existing. It works with Claude Code, Codex and GitHub Copilot, on any stack.

## 💡 Why scaiffold

Agents write code fast, but they forget the project between sessions, start coding before the problem is understood and leave documentation behind. scaiffold answers each of these with files and checks that live in your repository:

- 🧠 **Context that lasts:** what your project is and its rules are written once and loaded by your agent.
- 📐 **Decisions before code:** each change starts as a spec that you review.
- 🛡️ **Feedback from tools:** every commit reports what is out of date or broken, and new secrets are rejected.

## 🚀 Quick start

You need **Node.js** 22.20.0 or later and **Git**. In your project folder, run the command for your AI coding tool:

```bash
npx scaiffold --claude
npx scaiffold --codex
npx scaiffold --copilot
```

Then open your AI tool and run `/scaiffold-setup`. It asks one question at a time and fills in the project file and the commit checks. 🪄

Start your first change with `/scaiffold-design your idea`.

With Claude Code you need version 2.1.277 or later, or 2.1.281 on Amazon Bedrock or with telemetry off: older versions do not read `AGENTS.md`.

### ⚙️ Installer options

- Add `--ci` to also run the checks on GitHub Actions, for example `npx scaiffold --claude --ci`. You can add it later by running the command again.
- You can use more than one tool in the same project: run the command for each.
- Existing files are never overwritten. If you have a `CLAUDE.md`, the installer makes it import `AGENTS.md`.
- Cloned a project that already uses scaiffold? Run the command for your tool once. It installs the dependencies, generates the tool entries and enables the hook.

## 🔁 Workflow

```mermaid
flowchart LR
    A[📐 /scaiffold-design] --> B{👀 Review<br/>the design}
    B --> C[🔨 /scaiffold-build]
    C --> D{🔎 Review<br/>the code}
    D --> E[📦 /scaiffold-finish]
```

| Command | What it does |
| --- | --- |
| 🎤 `/scaiffold-setup` | Sets up the project knowledge, rules and checks |
| 📐 `/scaiffold-design your idea` | Describes the change and its components |
| 🔨 `/scaiffold-build` | Builds one component at a time, with tests |
| 📦 `/scaiffold-finish` | Updates specs and project knowledge, then archives |
| 🔍 `/scaiffold-explain` | Explains the project from its current code, writing nothing |
| ♻️ `/scaiffold-sync` | Updates the project knowledge, with your approval |
| 🤖 `/scaiffold-agent` | Creates or changes a development agent |

> 🙋 The two reviews are yours, and the commit checks do not replace them. Small fixes do not need a proposal.

## 🛡️ Checks

A commit is rejected only when it **adds** a common secret format or a `.env` file (`.env.example`, `.env.sample` and `.env.template` are allowed).

Everything else lets the commit through and ends it with a warning block that comes back until you fix it:

- 📄 the block of `AGENTS.md` does not match its sources, or a document names a missing path
- 🤖 a `CLAUDE.md` or `CLAUDE.local.md` exists and does not import `AGENTS.md`
- 🗒️ a new Markdown file appears outside the expected places (allow more with the `markdown` field)
- 💥 a project command in `.scaiffold/project.json` fails (build, lint, types, tests, vulnerability scans)
- 📐 a spec is invalid
- 🔐 the repository already held a secret or a `.env` file
- 🔄 a generated skill or agent differs from its source

> ⚠️ Broken code can be committed and merged. For a hard barrier, run `sh .scaiffold/hooks/pre-commit --strict`, which fails on any warning. Some Git interfaces hide the output of a successful commit.

Building and archiving a change also pass through `.scaiffold/scripts/cli/gate.mjs`, which stops on unfinished setup, invalid or incomplete changes, unchecked tasks and spec scenarios that no test names (`Scenario: <name>`).

With `--ci`, `.github/workflows/scaiffold.yml` runs the same checks on GitHub: warnings become annotations, and only a new secret fails the job. Without it, nothing checks a commit that skipped the local hook.

If your project already uses another hooks folder (Husky, for example), it is kept: call `.scaiffold/hooks/pre-commit` from there.

## 📁 Structure

```text
your-project/
├── 🗺️ AGENTS.md          # map for agents, with a generated block
├── 🤖 .scaiffold/
│   ├── project.json      # 🧠 what your project is, its rules and commit commands
│   ├── skills/           # 🛠️ the scaiffold skills
│   ├── agents/           # 🧑‍💻 your agents, created with /scaiffold-agent
│   ├── scripts/          # ⚙️ setup, project knowledge and checks
│   ├── config/           # 🔒 the scaiffold core: questions, limits and sealed rules
│   ├── hooks/            # 🛡️ commit hook
│   └── package.json      # 📦 tools, such as OpenSpec
├── 📐 openspec/          # specs and changes
├── ✨ .agents/           # generated for Codex (skills only, no agents)
├── ✨ .claude/           # generated for Claude Code
└── ✨ .github/           # generated for GitHub Copilot
```

The block of `AGENTS.md` between `scaiffold:start` and `scaiffold:end` comes from the core and from `project.json`. Change it with `/scaiffold-sync` or `node .scaiffold/scripts/cli/context.mjs`; the rest of the file is yours.

### 🔄 Generated files

The skills and agents in the tool folders are generated copies. Edit the sources in `.scaiffold/`, then update every tool already set up (also after a pull):

```bash
node .scaiffold/scripts/cli/setup.mjs
```

## ⬆️ Upgrading

Moving to a new major version? Follow the upgrade steps in the [changelog](CHANGELOG.md).

## 🤝 Contributing

To change scaiffold itself, see [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

[MIT](LICENSE)

---

<div align="center">

Made with 💜, ☕ and a few good specs.

</div>
