---
name: mcp-binary-resource-streaming
description: High-efficiency chunked transfer and base64 blob streaming for Model Context Protocol multimedia resources.
---

# MCP Binary Resource Streaming

## Objective
Transmit large image, audio, and compiled artifact payloads across MCP clients without causing JSON-RPC transport buffers to overflow.

## Streaming Protocol
- **Chunk Size**: Standardized 64KB fragment slices.
- **Envelope**: Multi-part JSON payload containing `chunk_index`, `total_chunks`, and base64-encoded `data`.
