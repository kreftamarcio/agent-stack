---
name: mcp-schema-compatibility-tester
description: Automated backwards-compatibility test harness for Model Context Protocol schema definitions.
---

# MCP Schema Compatibility Tester

## Objective
Detect breaking API changes before updating production MCP server definitions.

## Checks
1. Validate no previously required property has been removed.
2. Confirm existing parameter type definitions remain compatible.
3. Assert all new tool definitions provide complete description docstrings.
