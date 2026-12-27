---
name: scaiffold-agent
description: Guide the user to create, change or remove a development agent of the project.
disable-model-invocation: true
---

# Organise the project agents

Agents live in `.scaiffold/agents/`, one file each. Never edit the copies in tool folders.

## Before creating

1. List `.scaiffold/agents/`. If an agent already covers the need, propose changing it.
2. Say so if no agent is needed: a rule in `AGENTS.md` or a single request is often enough. Each agent adds its description to every session.

## Interview

Ask one question at a time and never fill in an answer yourself:

1. What should it do, and what should it not do?
2. When should it be used?
3. May it edit files or run commands? Give it only the tools it needs.
4. What should it report back?

## Write

Show the file and wait for approval. Name it `scaiffold-<role>.md`, with this shape:

    ---
    name: scaiffold-<role>
    description: what it does and when to use it, in one line
    tools: Read, Grep, Glob
    ---

    Instructions. Point to the context files instead of repeating them.

Then run `node .scaiffold/scripts/cli/setup.mjs` to install it in every tool already set up. To remove an agent, delete its file and run the same command. Codex does not receive agents: say so if the user works with it.
