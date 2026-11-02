---
name: mcp-schema-version-negotiator
description: Negotiates schema and protocol version compatibility during MCP client-server handshakes.
---

# MCP Schema Version Negotiator

## Objective
Ensures backward compatibility between Model Context Protocol clients and servers during initial initialization by resolving highest mutually supported protocol versions.

## Negotiation Flow
1. Client sends supported versions: `["2024-11-05", "1.0.0"]`.
2. Server matches highest supported: `"2024-11-05"`.
3. Handshake completes with locked capability set.
