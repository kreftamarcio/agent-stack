---
name: mcp-resource-etag-caching
description: HTTP/JSON-RPC ETag validation preventing duplicate payload transmission on unmutated Model Context Protocol resources.
---

# MCP Resource ETag Caching

## Objective
Conserve bandwidth when agents frequently query static documentation or schema resources by returning HTTP 304 / `NOT_MODIFIED`.

## Conditional Request
```json
{
  "jsonrpc": "2.0",
  "method": "resources/read",
  "params": {
    "uri": "docs://gemini/kv-cache",
    "_meta": { "ifNoneMatch": "W/\"7a8f-20261020\"" }
  },
  "id": "req-88"
}
```
