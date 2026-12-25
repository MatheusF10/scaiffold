# AGENTS.md

Project map for agents. Keep it short: pointers only, plus what cannot be inferred from the code.

## Project

- Name: _Pending: name_
- Language and stack: _Pending: stack_

## Where things live

Project knowledge, in `.scaiffold/context/`:

- `ARCHITECTURE.md`: purpose, flows and integrations. Read before designing or changing the structure.
- `RULES.md`: coding standards, testing and security. Read before writing or reviewing code.

The paths are defined in `.scaiffold/config/paths.json`.

Behaviour, in `openspec/`:

- `specs/`: what the system does today. Read before changing it.
- `changes/`: work in progress. Read when planning or implementing.

Do not read `openspec/changes/archive/` unless explicitly asked: it is history, not the current state.

## Workflow

`/scaiffold-design` → human review → `/scaiffold-build` → human review → `/scaiffold-finish`

## Context convention

- Read the main file first, then open only the referenced files that the task needs.
- When a main file passes 150 lines, move a subject into the folder with the same name (`architecture/`, `rules/`) and reference it in the main file with when to read it.
- One level only: no folders inside those folders.
- Do not add index files or summaries that repeat what file names or other files already say.
- Each piece of information lives in one place. Update instead of appending; delete what is no longer true.
- Do not create other `.md` files (notes, summaries, plans): work in progress goes to `openspec/changes/`.
- Keep files readable both as source and as preview: headings, short paragraphs and lists. No tables or HTML.
- Everything in the repository is written in English.

## Skills and agents

Under `.scaiffold/`, edit only the sources in `skills/` and `agents/`, named `scaiffold-*` (create agents with `/scaiffold-agent`), then run `node .scaiffold/scripts/cli/setup.mjs`. The copies in tool folders are generated.

## Checks

Checks run automatically on commit. Only new secrets and `.env` files reject it; everything else is a warning at the end of the output.

- Report every warning to the user. Never call a commit clean when it has warnings.
- Fix the warnings your change introduced.
- Do not bypass the checks (`--no-verify`) or weaken them.
