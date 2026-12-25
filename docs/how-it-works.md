# 🧭 How it works

## ⚙️ Installer options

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

- `/scaiffold-setup`: sets up the project context, rules and checks
- `/scaiffold-design your idea`: describes the change and its components
- `/scaiffold-build`: builds one component at a time, with tests
- `/scaiffold-finish`: updates specs and component documents, then archives
- `/scaiffold-agent`: creates or changes a development agent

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

## 🔄 Generated files

The skills and agents in the tool folders are generated copies. Edit the sources in `.scaiffold/`, then update every tool already set up (also after a pull):

```bash
node .scaiffold/scripts/cli/setup.mjs
```
