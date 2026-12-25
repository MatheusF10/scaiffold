# tool-sources

## Responsibility

Hold every published file once, in `src/`, with its tests beside it.

## Interface

- `src/utils/`: helpers shared by the installer and the installed scripts. Imports nothing outside itself.
- `src/tool/cli/`: the installer and the CI workflow it can install.
- `src/tool/runtime/`: mirrors the tool-owned part of `.scaiffold/`.
- `src/template/`: mirrors the root of a new project, with blank files.

## Constraints

- `src/template/` stays blank: this repository's own documentation lives at the root and in `.scaiffold/`.
- A skill or context template added under `src/` warns that the Markdown file is not expected, on the commit that adds it. This is accepted: allowing `src/` would change the config installed in user projects.
