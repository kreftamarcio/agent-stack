---
name: mcp-server-backpressure-token-limiter
description: Enforces backpressure shedding on incoming MCP requests when GPU queue latency spikes.
---

# MCP Server Backpressure Token Limiter

## Objective
Protects inference servers from cascading latency collapses by shedding incoming non-critical MCP tool requests when p99 queue latency exceeds 1.500ms.

## Shedding Policy
- Tier 1 (Health, Cache Read): Never shed.
- Tier 2 (Standard Tool Call): Shed if queue $> 1.5\text{s}$.
- Tier 3 (Batch Extraction): Shed if queue $> 800\text{ms}$.
