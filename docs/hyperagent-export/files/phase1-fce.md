## What

- `zod` added to `dependencies` in `package.json` (was referenced in source but absent from the manifest).
- `package-lock.json` created (was not previously committed).
- `src/executor.ts`: unused `import { z }` removed (only `ZodSchema` type and `.safeParse()` method on a schema instance are used); `ZodIssue` imported and used to type the `map` callback parameter at line 200 — eliminates the implicit `any`.

## Why

`tsc --noEmit` reported 3 errors: two `TS2307` "cannot find module 'zod'" errors and one `TS7006` implicit-`any` on the untyped callback parameter. The missing dependency also meant `npm install` in a clean environment would fail.

## Verification

- `tsc --noEmit`: 3 errors before, 0 after.
- `npm test`: existing tests pass; no regressions.
