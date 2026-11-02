---
name: context-dynamic-compression-threshold
description: Dynamic compression aggressiveness based on context window capacity utilization.
---

# Context Dynamic Compression Threshold

## Objective
Progressively scales context compression aggressiveness from 0% (light prompt) to 60% (nearing 1M token ceiling) to protect response quality while preventing truncation.

## Compression Tiers
- `< 50%` Usage: Passthrough (`ratio = 1.0`)
- `50% - 75%`: Redundancy prune (`ratio = 0.85`)
- `75% - 90%`: AST & markdown minify (`ratio = 0.60`)
- `> 90%`: Semantic summary distillation (`ratio = 0.40`)
