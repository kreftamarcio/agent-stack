---
name: context-compression-techniques
description: Lossless and semantic context compression methodologies to maximize information density per token.
---

# Context Compression Techniques

## Objective
Compress tabular and textual datasets by 35-50% before context window insertion without degrading reasoning fidelity.

## Techniques
1. **Header Normalization**: Condense verbose markdown tables to concise TSV/CSV format.
2. **Entity Deduplication**: Substitute repeated long entity strings with compact identifiers.
3. **AST Filtering**: Strip extraneous boilerplate and comments from reference codebases.
