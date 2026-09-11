# self-improving-agent-runtime

Functional TypeScript MVP for bounded, verifier-gated agent evolution.

## Implemented
- Independent proposal verification with hard self-verification rejection.
- Evidence gates for reproducibility, minimum improvement, invariant failures, and proposal identity.
- Iteration, cost, duration, and changed-file budgets.
- Stale-parent protection against concurrent or outdated promotions.
- Atomic in-memory state promotion with explicit rollback reference.
- First-class escalation for high-risk proposals.
- Append-only decision ledger, JSON CLI, nine tests, and CI.

## Run
```bash
npm install
npm run typecheck
npm test
npm run build
npm run run -- run.json
```

Exit codes: `0` promoted, `2` escalated, `3` rejected, `1` invalid input/runtime error.

## Honest boundary
The MVP uses an in-memory state store and injected evaluation evidence. Process isolation, real patch execution, durable signed ledger, Git transactions, hidden holdouts, and integration with the other four Q1 MVPs remain roadmap work.
