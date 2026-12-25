# self-install

## Responsibility

Keep this repository's generated files equal to what a build of `src/` would install.

## Interface

- `npm run dev -- [tool]`: generates them and sets up the tool.
- `node scripts/dev.mjs --check`: reports the copies that differ, run on every commit by `.scaiffold/hooks/commands.sh`.

## Constraints

- It copies from a temporary build instead of running the installer, which never overwrites. Symlinks need extra rights on Windows, and versioned copies drift.
- It deletes only the generated paths, never what the project owns in `.scaiffold/`.
- A fresh clone has no hook until `npm run dev` runs.
