---
name: mcp-stdio-utf8-chunk-decoder
description: Resilient multi-byte UTF-8 character boundary reassembly across stream chunk buffers in stdio MCP transports.
---

# MCP Stdio UTF-8 Chunk Decoder

## Objective
Prevent fatal `UnicodeDecodeError` exceptions when multi-byte UTF-8 code points (e.g. emojis, non-Latin scripts) are split across chunk read boundaries.

## Solution Architecture
Maintain an incremental `codecs.getincrementaldecoder('utf-8')` state machine to retain partial multibyte sequences until the terminating byte slice arrives.
