---
name: mcp-binary-base64-stream-chunker
description: Stream-friendly 3-byte aligned base64 encoding chunking large binary assets for Model Context Protocol transports.
---

# MCP Binary Base64 Stream Chunker

## Objective
Stream large binary files (weights, images, zip bundles) without loading entire blobs into memory or producing invalid padding characters.

## Alignment Rule
Always slice input buffers at multiples of 3 bytes ($3 \times 1024 = 3072$) so that intermediate base64 chunks never require `=` padding.
