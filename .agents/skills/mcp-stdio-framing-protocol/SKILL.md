---
name: mcp-stdio-framing-protocol
description: High-reliability line-delimited and header-delimited JSON-RPC framing for stdio Model Context Protocol servers.
---

# MCP Stdio Framing Protocol

## Objective
Prevent JSON parse truncation and buffer alignment bugs across standard input/output pipes between parent LLM processes and subagent tools.

## Protocol Standards
- **Line Delimited**: Each JSON-RPC object terminated by `\n` without internal non-escaped newlines.
- **Content-Length Header**: Optional LSP-style framing (`Content-Length: <bytes>\r\n\r\n<json>`) for high-payload transfers.
