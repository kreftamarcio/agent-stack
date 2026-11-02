---
name: mcp-schema-strict-boolean-coercion
description: Resilient type coercion handling stringified booleans and numbers passed by LLM agents to strict JSON schemas.
---

# MCP Schema Strict Boolean Coercion

## Objective
Prevent deserialization crashes when models pass `"true"` instead of `true` or `"42"` instead of `42` to strict tool schema parameters.

## Coercion Rules
- Strings `"true"`, `"True"`, `"1"` coerce to boolean `True`.
- Strings `"false"`, `"False"`, `"0"` coerce to boolean `False`.
