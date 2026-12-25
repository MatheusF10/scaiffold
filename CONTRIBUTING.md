# 🤝 Contributing

## 🚀 After cloning

```bash
npm install
npm run dev -- claude   # or codex, copilot
```

`npm run dev` generates the scaffold of this repository in `.scaiffold/`, installs its tools and enables the Git hooks. Until you run it, no commit is checked.

## 📁 Layout

- `src/utils/`: helpers shared by the installer and the installed scripts.
- `src/tool/cli/`: the installer.
- `src/tool/runtime/`: the code installed into projects under `.scaiffold/`.
- `src/template/`: the blank files a new project starts from.
- `scripts/`: build and self-install, only for this repository.
- `dist/`: built from `src/`, the only code published to npm. Not versioned.

## ✏️ Changing scaiffold

Edit the sources in `src/`, never the generated copies in `.scaiffold/`, then run `npm run dev` again (also after a pull). A commit warns when a copy is out of date.

- `npm test` runs the tests, which sit next to what they test.
- `npm run fix` formats and lints.
- `npm run build` generates `dist/`; packing and publishing run it too.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org), which decide the next release; a `commit-msg` hook checks them.

## 🛡️ Checks

The checks of this repository live in `.github/pipelines/`, and the GitHub workflows only call them. They run on pull requests and pushes to `master`; run them by hand with `sh .github/pipelines/validate.sh`.
