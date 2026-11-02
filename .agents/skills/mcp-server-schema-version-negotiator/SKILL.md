---
name: mcp-server-schema-version-negotiator
description: Dynamic handshake protocol negotiating JSON Schema compatibility versions between heterogeneous MCP agents.
---

# MCP Server Schema Version Negotiator

## Objective
Prevent fatal schema deserialization exceptions when newer LLM client versions interact with legacy or third-party MCP tool servers.

## Handshake Flow
During client `initialize` request, send supported schema version ranges (e.g. `2024-11-05` to `2026-04-01`). The server selects the highest mutually supported dialect.
