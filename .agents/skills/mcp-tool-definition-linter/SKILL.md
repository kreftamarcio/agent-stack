---
name: mcp-tool-definition-linter
description: Static validation and docstring linting for Model Context Protocol JSON schema definitions.
---

# MCP Tool Definition Linter

## Objective
Prevent tool-calling hallucinations by enforcing descriptive parameter docstrings and non-ambiguous JSON schema types.

## Linting Rules
1. `description` must exceed 20 characters and explicitly state return formats.
2. Every property in `properties` must have a defined `type` and `description`.
3. `required` array must only list keys declared in `properties`.
