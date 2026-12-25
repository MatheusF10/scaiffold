# package-build

## Responsibility

Turn `src/` into `dist/`, the only code published to npm.

## Interface

`npm run build` (`scripts/build.mjs`), also run by `prepack`, so packing and publishing cannot skip it.

## Constraints

- It only copies, leaving out tests: `dist/` has the shape of `src/`, so relative imports work in both.
- It prints nothing on success, so that `npm pack --json` stays readable.
- It runs without installed dependencies, as the publish job does not install them.
