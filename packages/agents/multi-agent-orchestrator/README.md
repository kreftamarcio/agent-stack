# Multi-Agent Orchestrator

**Contract-first orchestration for cooperative LLM agents in strict TypeScript.** Run sequential, parallel, DAG, or quorum workflows without hiding partial failure.

[![CI](https://github.com/sheenabrantleybfl8f-png/multi-agent-orchestrator/actions/workflows/ci.yml/badge.svg)](https://github.com/sheenabrantleybfl8f-png/multi-agent-orchestrator/actions) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6)](https://www.typescriptlang.org/) [![License](https://img.shields.io/badge/license-MIT-2E7D32)](LICENSE)

## Why it is different

- **Strict quorum:** agreement is calculated against the eligible pool, so failed peers cannot create fake unanimity.
- **Abort-aware lifecycle:** cancellation propagates through agents, retries, and provider calls.
- **Schema gates:** Zod validates output at the agent boundary before state changes.
- **Rolling-window breakers:** recent provider failures drive isolation and half-open recovery.
- **Explicit partial success:** incomplete work is represented, not flattened into success.

## Architecture

```text
request
  -> orchestration strategy (sequential | parallel | DAG | quorum)
  -> agent executor
  -> retry + schema gate + provider registry
  -> traceable result or typed failure
```

## Verify locally

```bash
git clone https://github.com/sheenabrantleybfl8f-png/multi-agent-orchestrator.git
cd multi-agent-orchestrator
npm install
npm run typecheck
npm test
npm run build
```

## Best fit

Use this for workflows where multiple agents must coordinate under explicit dependencies, cancellation, validation, and consensus rules. A single assistant call does not need an orchestrator.

## Design decisions

The repository documents cancellation, strict quorum, retry budgets, and typed provider routing as ADRs under [`docs/adr`](docs/adr). Those trade-offs are part of the API contract, not implementation trivia.

## Status

Active implementation. Check CI and source exports for the current supported surface. No throughput or superiority benchmark is claimed.

## Contributing

High-value contributions include deterministic failure fixtures, cancellation races, DAG cycle cases, and false-consensus regressions.

Built by [Sheena Brantley](https://github.com/sheenabrantleybfl8f-png), self-taught software and AI developer.

## License

MIT
