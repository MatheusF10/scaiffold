---
name: scaiffold-setup
description: Interview the user and set up the project context, rules and checks.
disable-model-invocation: true
---

# Set up the project

The script decides what to ask and where each answer goes. You hold the conversation.

## Loop

1. Run `node .scaiffold/scripts/cli/interview.mjs next`.
2. Ask the user that question, and only that one.
3. Write the answer in clear, short English. Show it and wait for approval.
4. Record it with `node .scaiffold/scripts/cli/interview.mjs answer <id> "<text>"`. If the user does not know, run `node .scaiffold/scripts/cli/interview.mjs skip <id>`.
5. Repeat until it prints `done`. The user can stop at any point and resume later.

## Never invent

- Write only what the user said or approved. Do not add detail, examples or best practices they did not ask for.
- If an answer is vague, ask again instead of completing it.
- If the repository already has code, you may suggest an answer, naming the file it comes from. It still needs approval.
- Do not edit the context files or the hook by hand during the interview.

## Scanners

If the user does not know which `scanners` to use, suggest for their stack one tool that analyses the code and one that audits the dependencies, and record them only when approved.

## Commands

The answer to `commands` is shell code for `.scaiffold/hooks/commands.sh`, one command per line, including the approved scanners, set to fail on high severity findings. While there is no code, guard it with the project file that the first change creates (`package.json`, `pom.xml`, `pyproject.toml`), so that commits do not warn, for example `if [ -f pom.xml ]; then mvn test; fi`.

If the project has `.github/workflows/scaiffold.yml`, the same commands run on GitHub. If they need a toolchain or dependencies, propose the steps that install them there.

## Finish

Run `node .scaiffold/scripts/cli/interview.mjs verify`. A commit only warns about these problems, so fix what you can now. Report every warning, what failed and what is still not defined. Do not start implementing: the next step is `/scaiffold-design`.
