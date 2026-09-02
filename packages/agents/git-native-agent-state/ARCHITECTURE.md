# Architecture

## State layout
`.agent/identity.json`, `rules/`, `memory/episodic/`, `memory/semantic/`, `skills/`, `tools/`, `plans/`, `decisions/`, `locks/`.

## Components
- SchemaRegistry validates every state node.
- Materializer converts a commit tree into canonical runtime state.
- SemanticDiff describes meaning-level changes.
- MergePlanner applies per-domain conflict rules.
- ProvenanceIndex links claims to source artifacts and commits.
- StateSigner optionally signs canonical state roots.

## Merge rules
- Identity and safety policy conflicts require human resolution.
- Semantic memory merges by stable claim ID, provenance, confidence, and supersession.
- Episodic memory is append-only except explicit redaction tombstones.
- Skills merge only when dependency and capability constraints remain valid.

## Invariant
Runtime state is derived only from a validated immutable commit tree.
