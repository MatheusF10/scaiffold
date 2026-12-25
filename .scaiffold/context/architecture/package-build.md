# package-build

## Responsibility

Turn `src/` into `dist/`, the only code published to npm.

## Interface

`npm run build` (`scripts/build.mjs`), also run by `prepack`, so packing and publishing cannot skip it. Self-install, the package check and the installer tests build into a temporary folder.

## Constraints

- It only copies, leaving out tests, and never rewrites imports.
- It also copies `utils/` into `tool/runtime/scripts/lib/`, where the installed scripts import it from. In `src/` those imports do not resolve, so runtime code is tested from a copy.
- It prints nothing on success, so that `npm pack --json` stays readable.
- It runs without installed dependencies, as the publish job does not install them.
