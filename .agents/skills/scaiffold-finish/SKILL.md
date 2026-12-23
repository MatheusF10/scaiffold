---
name: scaiffold-finish
description: Archive a finished change and update the project documentation.
disable-model-invocation: true
---

# Finish a change

Below, `os` means `node .agents/node_modules/@fission-ai/openspec/bin/openspec.js`.

1. Find the change with `os list --json`. Ask which one if there are several.
2. Stop if `tasks.md` has unchecked tasks.
3. Ask the user to confirm that they reviewed the code. Without that confirmation, stop.
4. Run `os instructions archive --change <name> --json` and keep its guidance.
5. Run `os archive <name> -y`. It updates the specs: do not edit them by hand, except to replace a `Purpose` left as `TBD`.
6. Follow the guidance from step 4.
7. Run `node .agents/scripts/check.mjs` and fix what it reports.
