# pipeline-checks

## Responsibility

Generate, test, build and verify before publishing.

## Interface

`.github/pipelines/validate.sh` and `verify-package.sh`, called by the workflows in `.github/workflows/`.

## Constraints

- The package check rejects any file that is neither built from `src/`, added by npm nor the README banner.
- Commit checks run in strict mode: here a warning is a failure.
