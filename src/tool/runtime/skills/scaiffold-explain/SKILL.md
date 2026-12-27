---
name: scaiffold-explain
description: Explain the project, or one part of it, from its current code.
disable-model-invocation: true
---

# Explain the project

Explain what the user asked about, or the whole project when they named nothing.

1. Start from `AGENTS.md`, then read only the code and specs that the subject needs.
2. Answer briefly, in the user's language: what it is for, its parts and how they connect. Add detail only when asked.
3. Name the files each statement comes from. Say what you could not confirm in the code.
4. If `AGENTS.md` says something the code contradicts, point it out and suggest `/scaiffold-sync`.

Write no files. Never show credentials or other secrets found in the code.
