---
name: scaiffold-setup
description: Interview the user and set up the project knowledge, rules and checks.
disable-model-invocation: true
---

# Set up the project

The script decides what to ask and where each answer goes. You hold the conversation. Below, `context` means `node .scaiffold/scripts/cli/context.mjs`.

## Loop

1. Run `context next`.
2. Ask the user that question, and only that one.
3. Turn the answer into clear, short English entries. Show them and wait for approval.
4. For a list, run `context add <id> "<entry>"` once per entry. For a text, run `context set <id> "<text>"`. Give `-` as the text to send it on standard input.
5. If the user has nothing to say, run `context set <id>` with no text. To leave a question for later, run `context next --after <id>`.
6. Repeat until it prints `done`. The user can stop at any point and resume later.

## Never invent

- Write only what the user said or approved. Do not add detail, examples or best practices they did not ask for.
- If an answer is vague, ask again instead of completing it.
- If the repository already has code, you may suggest an answer, naming the file it comes from. It still needs approval.
- Never edit `.scaiffold/project.json` or the block of `AGENTS.md` by hand.

## Scanners

If the user does not know which `scanners` to use, suggest for their stack one tool that analyses the code and one that audits the dependencies, and record them only when approved.

## Commands

Each entry of `commands` is one line of shell code that runs on every commit, so show it before adding it. Include the approved scanners, set to fail on high severity findings. While there is no code, guard it with the project file that the first change creates (`package.json`, `pom.xml`, `pyproject.toml`), so that commits do not warn, for example `if [ -f pom.xml ]; then mvn test; fi`.

If the project has `.github/workflows/scaiffold.yml`, the same commands run on GitHub. If they need a toolchain or dependencies, propose the steps that install them there.

## Finish

Run `context verify`. A commit only warns about these problems, so fix what you can now. Report every warning, what failed and what is still not defined. Do not start implementing: the next step is `/scaiffold-design`.
