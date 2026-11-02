---
name: declarative-prompt-compiler
description: Compiler methodology for turning structured YAML/JSON specifications into optimized, cached LLM system prompts.
---

# Declarative Prompt Compiler

## Objective
Decouple prompt specifications from runtime execution, compiling YAML templates into minified, token-optimized system prompts.

## Pipeline
1. Ingest declarative schema and role definitions.
2. Inject standardized safety disclaimers and compliance headers.
3. Order immutable prefix tokens first for maximum KV-cache hit rate.
