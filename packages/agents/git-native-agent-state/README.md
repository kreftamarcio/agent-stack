# git-native-agent-state

Functional TypeScript MVP for deterministic, evidence-aware agent state stored as Git-addressable files.

## Implemented
- Typed identity, policy, memory, skill, and tool state.
- Deterministic materialization from a path-to-content Git tree and canonical state hash.
- Expiring memories, provenance, supersession, confidence selection, and redaction tombstones.
- Three-way semantic merge with mandatory human resolution for conflicting identity or policy changes.
- Meaning-level state diff, JSON CLI, eight tests, and CI.

## Run
```bash
npm install
npm run typecheck
npm test
npm run build
npm run state -- tree.json
```

## Honest boundary
This MVP consumes a serialized Git tree; direct Git object adapters, commit signing, encrypted confidential blobs, branch protection integration, and distributed provenance indexes remain roadmap work.
