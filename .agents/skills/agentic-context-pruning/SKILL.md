---
name: agentic-context-pruning
description: Heuristic context pruning patterns to remove stale tool outputs, dead ends, and repetitive error traces.
---

# Agentic Context Pruning

## Objective
Maintain pristine context density in long-horizon agent loops by strategically compressing or evicting intermediate scratchpad steps.

## Pruning Heuristics
1. **Dead-End Eviction**: If a subagent attempts an approach that fails and rolls back, collapse the 20-step trial into a 2-line summary.
2. **Verbose Log Truncation**: When terminal output exceeds 50 lines, retain only the head (first 10 lines) and tail (last 15 lines).
3. **Artifact Externalization**: Store large raw data payloads on disk and pass only filesystem URIs to the context.
