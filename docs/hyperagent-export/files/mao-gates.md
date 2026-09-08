## What

- `package-lock.json` committed (4238 lines); `npm install` replaced with `npm ci` in both CI jobs.
- "Verify lockfile is in sync" step added immediately after install: `git diff --exit-code -- package.json package-lock.json` exits non-zero on drift.
- "Lint" step added to the quality CI job: `npm run lint`.
- `examples/` added to the `tsconfig.json` include array and to both the `lint` and `lint:fix` npm scripts.
- SHA-pinned action refs and job permissions unchanged.
- No `|| true`, `|| echo`, `continue-on-error`, or `always()` masking anywhere in the workflow.
- README "Current status" section added with the current gate results and fix paths.

## Why

Installs were not reproducible (no committed lockfile, `npm install` may resolve newer versions). The lint step was absent from CI, and `examples/` was excluded from both lint and typecheck scope. Adding these gates surfaces the current backlog of lint and typecheck errors so they can be tracked and resolved.

## Verification

Evidence logs under `evidence/`:

- `gates-red-ci.log`: pinning zod to 3.24.0 (lockfile resolves 3.25.76) causes `npm ci` to fail with `EUSAGE`.
- `gates-red-drift.log`: a `package.json` edit with no matching lockfile update causes `git diff --exit-code` to exit 1; clean state exits 0.
- `gates-red-lint.log`: adding `const x: any = 1;` to a `src/` file causes `npm run lint` to report `no-explicit-any` and exit non-zero.
- `gates-green.log`: clean-state `npm ci` and drift check both exit 0.

Current gate results (enforced in CI, fixes in progress):

- ESLint: 352 errors, 48 warnings (114 auto-fixable via `npm run lint:fix`).
- `tsc --noEmit`: 12 errors across 7 files.
- Vitest: 12 failing / 58 (all in `tests/unit/orchestrator.test.ts`; test setup missing `ProviderRegistry`).
