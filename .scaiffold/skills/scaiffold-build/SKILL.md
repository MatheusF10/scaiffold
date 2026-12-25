---
name: scaiffold-build
description: Implement a reviewed design, one component at a time.
disable-model-invocation: true
---

# Build a change

Below, `os` means `node .scaiffold/scripts/cli/openspec.mjs`.

1. Find the change with `os list --json`. Ask which one if there are several.
2. Run `node .scaiffold/scripts/cli/gate.mjs build <name>`. If it fails, report the errors and stop.
3. Ask the user to confirm that they reviewed the proposal and the design. Without that confirmation, stop.
4. Run `os instructions apply --change <name> --json`, read the files it lists and follow its instruction and guidance.
5. Implement one component at a time. Run its tests and checks, then mark its tasks `[x]` in `tasks.md`.
6. If a task is unclear or the design proves wrong, stop and ask.
7. Summarise what changed per component and ask the user to review the code. The next step is `/scaiffold-finish`.
