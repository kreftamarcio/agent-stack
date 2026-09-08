## What

- `src/core/guardrails.ts`: import paths corrected to modules that exist in this repository.
  - `./config.js` → `src/core/config.ts` (created: `GuardrailsConfig` and `ExecutionResult` types derived from the actual guard interfaces and the shape `Guardrails.execute()` constructs).
  - Five non-existent guard imports removed (`TopicGuard`, `TokenBudgetGuard`, `SchemaGuard`, `PIIScannerGuard`, `ToxicityGuard`); no real module counterparts exist in this repository with compatible interfaces.
- Undefined-narrowing errors at lines 79 and 120 fixed: `result.reason` (typed `string | undefined`) now uses a `?? 'blocked'` fallback where a `string` was required — no `!` assertion, no `as` cast.
- `tests/guardrails-smoke.test.ts` added: 4 unit tests, all passing.

## Why

`tsc --noEmit` reported 8 errors, all in `src/core/guardrails.ts`: two `TS2339` undefined-narrowing errors and six `TS2307` "cannot find module" errors from the non-existent imports. The entry-point file was not usable as a module boundary.

## Verification

- `tsc --noEmit`: 8 errors before, 0 after.
- `npm test`: smoke tests pass; no existing tests broken.
