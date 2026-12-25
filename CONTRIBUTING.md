# 🤝 Contributing

The installer lives in `bin/`, only in this repository. When changing scaiffold itself, run `npm install` once, then `npm run fix` to format and lint. Commit messages follow [Conventional Commits](https://www.conventionalcommits.org), which decide the next release; a `commit-msg` hook checks them.

The checks of this repository live in `.github/pipelines/`, and the GitHub workflows only call them. They run on pull requests and pushes to `master`; run them by hand with `sh .github/pipelines/validate.sh`.
