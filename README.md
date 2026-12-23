<div align="center">

<img src="docs/banner.svg" alt="scaiffold banner" width="100%" />

<br />

# ✨ scaiffold ✨

**A language-agnostic base for agentic software development.** 🤖🏗️

[![Node](https://img.shields.io/badge/Node.js-22.20+-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Git](https://img.shields.io/badge/Git-hooks-F05032?style=for-the-badge&logo=git&logoColor=white)](https://git-scm.com)
[![Claude Code](https://img.shields.io/badge/Claude-Code-D97757?style=for-the-badge&logo=claude&logoColor=white)](https://claude.com/claude-code)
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

You need **Node.js 22.20+** and **Git**. In your project folder:

```bash
npx scaiffold --claude
```

Then open Claude Code and run `/scaiffold-setup`. It asks one question at a time and fills in `AGENTS.md`, the context files and the commit checks. 🪄

> 💡 Cloned a project that already uses scaiffold? Run the same `npx scaiffold --claude` once. It installs the tools and enables the hook, and keeps your files.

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
- 💥 a project command fails (build, lint, types, tests)
- 📐 a spec is invalid

The GitHub Actions pipeline runs the hook, checks JavaScript syntax and verifies the npm package contents on pull requests and pushes to `master`.

## 📦 Releases

Releases are versioned with [Conventional Commits](https://www.conventionalcommits.org/). Push commits to `master` using `feat:` for a minor release, `fix:` for a patch release, and `!` or `BREAKING CHANGE:` for a major release. Release Please opens a version and changelog pull request; merging it creates a GitHub release and publishes the package to npm.

Configure npm Trusted Publishing for the `scaiffold` package with GitHub Actions, organization/user `MatheusF10`, repository `scaiffold`, and workflow filename `release.yml`. Allow the `npm publish` action in the trusted publisher settings. `package.json` must also declare the matching GitHub `repository.url`. This uses OIDC, so no `NPM_TOKEN` is needed.

On the first push to `master`, if `scaiffold@1.0.0` is not yet on npm, the workflow automatically publishes it and creates the `v1.0.0` GitHub release. Later releases are versioned by Release Please from Conventional Commits; its merged release pull request triggers validation and publishing. The workflow verifies each release tag matches `package.json` before publishing.

After a release is published, install and run the tool with:

```bash
npx scaiffold --claude
```

## 📁 Structure

```text
your-project/
├── 🗺️ AGENTS.md          # map for agents
├── 🤖 .agents/
│   ├── context/          # 🧠 architecture and rules (edit these)
│   ├── skills/           # 🛠️ the scaiffold skills
│   ├── agents/           # 🧑‍💻 your agents, created with /scaiffold-agent
│   ├── scripts/          # ⚙️ setup, interview and checks
│   ├── config/           # 📋 interview questions and document paths
│   ├── hooks/            # 🛡️ checks run on every commit
│   └── package.json      # 📦 tools, such as OpenSpec
├── 📐 openspec/          # specs and changes
└── ✨ .claude/           # generated for Claude Code
```

The installer lives in `bin/`, only in this repository.

---

<div align="center">

Made with 💜, ☕ and a few good specs.

<sub>⭐ If you like it, leave a star!</sub>

</div>
