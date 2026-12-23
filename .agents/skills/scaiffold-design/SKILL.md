---
name: scaiffold-design
description: Design a change and its components before any code is written.
disable-model-invocation: true
---

# Design a change

Below, `os` means `node .agents/node_modules/@fission-ai/openspec/bin/openspec.js`. Do not write code.

1. If `node .agents/scripts/interview.mjs next` reports a pending question, tell the user to run `/scaiffold-setup` first and stop.
2. If the request is unclear, ask before creating anything.
3. Run `os new change <short-kebab-name>`.
4. Run `os status --change <name> --json`. For each artifact that is ready, run `os instructions <artifact> --change <name> --json`, read the files it depends on and write the file it asks for, following its instruction and template. `context` and `rules` are constraints for you: do not copy them into the file.
5. Repeat step 4 until nothing needed for implementation is missing.
6. Run `os validate <name> --strict --no-interactive` and fix what it reports.
7. Summarise the components to add or change and what is out of scope. Ask the user to review the files. The next step is `/scaiffold-build`.
