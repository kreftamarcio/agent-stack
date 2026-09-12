# agent-memory

**Long-term memory for AI agents, split by what happened, what is true, and how to act.**

[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6)](https://www.typescriptlang.org/) [![Node](https://img.shields.io/badge/Node.js-20%2B-339933)](https://nodejs.org/) [![Status](https://img.shields.io/badge/status-WIP-F59E0B)](#status)

## The model

| Store | Meaning | Lifetime |
|---|---|---|
| Episodic | Timestamped events | Short |
| Semantic | Facts and relations | Long |
| Procedural | Reusable successful actions | Longest |

Conversation truncation forgets by age. This library ranks memories using relevance, recency, importance, and decayed strength, then assembles context under a token budget.

## Core mechanics

- Interpretable half-life decay per store
- Diminishing-return reinforcement on retrieval
- Write-time importance signals
- Token-budgeted recall with omitted-count reporting
- Episodic consolidation into facts and procedures
- First-class corrections and surfaced conflicts

```text
observation -> classify -> store -> decay/consolidate -> rank -> context budget
```

## Verify locally

```bash
git clone https://github.com/sheenabrantleybfl8f-png/agent-memory.git
cd agent-memory
npm install
npm run typecheck
npm test
npm run build
```

## Why conflicts are not silently resolved

Two sources disagreeing is information. Quietly overwriting one produces confident stale memory; surfacing the conflict lets a caller ask, verify, or apply an explicit policy.

## Status

Work in progress. Store model, scoring, retrieval, and consolidation are implemented. Vector adapters and an LLM summarization backend remain in development. No long-horizon recall benchmark is published.

## Roadmap

- Qdrant and pgvector adapters
- Graph relations and multi-hop recall
- Cross-agent access controls
- Forgetting audit trail
- Reproducible long-horizon benchmark

## License

MIT
