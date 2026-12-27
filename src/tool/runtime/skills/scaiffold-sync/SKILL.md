---
name: scaiffold-sync
description: Rewrite and update the project knowledge so that it is short and true.
disable-model-invocation: true
---

# Synchronise the project knowledge

Below, `context` means `node .scaiffold/scripts/cli/context.mjs`.

1. Read `.scaiffold/project.json` and the parts of the code and specs that its entries describe.
2. Older installations keep knowledge in `.scaiffold/context/` and `.scaiffold/hooks/commands.sh`: read those too.
3. Propose changes, each with its reason: entries that are wrong, repeated, too long or visible in the code, and facts that are missing.
4. Ask the user to approve. Write only the changes the user approved.
5. Write them with `context add`, `context set` and `context remove`. Never edit the project file or the block of `AGENTS.md` by hand.
6. For a text with quotes or `$`, give `-` as the text and send it on standard input.
7. Run `context render` and `node .scaiffold/scripts/cli/check.mjs`, and report what they say.

Keep each entry one short sentence that the code does not already show. Show each commit command before adding it: it runs on every commit. Never record credentials or other secrets.

Do not delete the old files yourself: tell the user which ones are no longer read.
