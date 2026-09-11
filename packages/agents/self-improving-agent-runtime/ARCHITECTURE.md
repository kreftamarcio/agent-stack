# Architecture

## Invariants
1. An agent cannot verify or promote its own proposal.
2. No mutation reaches active state without evidence and policy approval.
3. Every run terminates by success, budget, no-progress, policy denial, or human escalation.
4. Every promotion is reversible.

## Components
- `ProposalEngine`: emits a typed mutation proposal.
- `SandboxRunner`: executes baseline and candidate in isolated snapshots.
- `EvidenceCollector`: stores cases, outputs, costs, latency, and hashes.
- `IndependentVerifier`: compares evidence without proposer influence.
- `PromotionGate`: applies policy and confidence thresholds.
- `StateTransaction`: activates candidate and records rollback reference.
- `EvolutionLedger`: append-only decisions and provenance.

## Flow
`baseline -> proposal -> sandbox -> evidence -> independent verification -> gate -> atomic promotion | reject -> ledger`

## Differential advantage
Most self-improving agents optimize and judge in one loop. This architecture separates authorship, evaluation, authorization, and activation, making improvement falsifiable and reversible.
