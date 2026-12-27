---
name: scaiffold-finish
description: Archive a finished change and update the project knowledge.
disable-model-invocation: true
---

# Finish a change

Below, `os` means `node .scaiffold/scripts/cli/openspec.mjs`.

1. Find the change with `os list --json`. Ask which one if there are several.
2. Run `node .scaiffold/scripts/cli/gate.mjs finish <name>`. If it fails, report the errors and stop.
3. Ask the user to confirm that they reviewed the code. Without that confirmation, stop.
4. Run `os instructions archive --change <name> --json` and keep its guidance.
5. If the change altered what `AGENTS.md` states about the project (structure, flows, integrations or rules), propose the entry changes. Write the approved ones with `node .scaiffold/scripts/cli/context.mjs`, removing what is no longer true.
6. Run `node .scaiffold/scripts/cli/gate.mjs archive <name>`; never archive with `os` directly. It updates the specs: do not edit them by hand, except to replace a `Purpose` left as `TBD`. Then follow the rest of the guidance.
7. Run `node .scaiffold/scripts/cli/check.mjs` and fix what it reports.
