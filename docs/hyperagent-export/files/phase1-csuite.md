## What

- `package-lock.json` refreshed via `npm audit fix` (no `--force`). Only the lockfile changed; no `package.json` dependency declarations were modified.
- Transitive dependency `nanoid` upgraded from a vulnerable version to `3.3.18` in the resolved lockfile. The `postcss`/`next` pair resolved correctly due to existing `overrides` in `package.json` (`postcss >=8.5.10`).

## Why

`npm audit` reported 3 production vulnerabilities: 1 high (nanoid < 3.3.18) and 2 moderate (postcss ≤ 8.5.22 and next 9.3.4-canary.0 – 16.3.0-preview.10 depending on the vulnerable postcss). Refreshing the lockfile resolves all three without a major version bump.

## Verification

- `npm audit`: 3 vulnerabilities before, 0 after.
- `npm test`: 26 tests pass (unchanged).
- `tsc --noEmit`: 0 errors (unchanged).
