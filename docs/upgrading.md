# ⬆️ Upgrading

## From 2.x

Version 3 warns instead of rejecting commits. The installer never overwrites files, so an existing project keeps rejecting them until you do this:

1. Create `.scaiffold/hooks/commands.sh` with your project commands: the lines at the end of `.scaiffold/hooks/pre-commit`.
2. Delete `.scaiffold/hooks/pre-commit`, `.scaiffold/scripts/`, `.scaiffold/skills/scaiffold-setup/` and `.github/workflows/scaiffold.yml`. Keep a copy of anything you changed in them, such as your own checks or workflow steps, and add it back afterwards. Your own checks now go in `.scaiffold/scripts/commit/rules/`.
3. Run `npx scaiffold@latest` with the flag for your tool, plus `--ci` if you want the workflow back.
4. In `AGENTS.md`, tell agents to report every warning of a commit. In `.scaiffold/context/RULES.md`, point to `.scaiffold/hooks/commands.sh` for the commands.

## From 1.x

Version 2 moves the scaffold from `.agents/` to `.scaiffold/`, and the installer does not migrate an existing project. In your project folder:

1. Move `context/` and `agents/` (if you have it) from `.agents/` to a new `.scaiffold/` folder.
2. In `AGENTS.md`, replace `.agents/` with `.scaiffold/`.
3. Delete `openspec/config.yaml` so that the new one is installed. If you customised it, keep a copy and merge your changes afterwards.
4. Delete the `scaiffold-*` folders in `.agents/skills/`, run `git config --unset core.hooksPath`, then run `npx scaiffold@latest` with the flag for your tool.
5. Copy your project commands from `.agents/hooks/pre-commit` to `.scaiffold/hooks/commands.sh`, replacing the `_Pending: commands_` line.
6. Delete `config/`, `hooks/`, `scripts/`, `node_modules/` and the `package*.json` files from `.agents/`.
