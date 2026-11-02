---
name: mcp-schema-strict-coercion
description: Coerces loosely typed JSON-RPC parameters into strictly typed values conforming to MCP schema.
---

# MCP Schema Strict Coercion

## Objective
Normalizes string booleans (`"true"`), string integers (`"42"`), and nullables emitted by LLMs into strict JSON-RPC schema types prior to tool handler dispatch.

## Coercion Rules
- String booleans: `{"true", "1", "yes"} -> True`
- String integers: `int(val)` or default fallback
- Nullables: `{"null", "none", ""} -> None`
