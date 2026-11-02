---
name: mcp-schema-code-generator
description: Code generation patterns for turning Model Context Protocol JSON schemas into typed Pydantic models.
---

# MCP Schema Code Generator

## Objective
Automatically generate strongly-typed Python dataclasses or Pydantic models from remote MCP tool schemas.

## Output Structure
- Strict type validation per field.
- Extraction of tool docstrings into model descriptions.
- Auto-generation of default values for non-required properties.
