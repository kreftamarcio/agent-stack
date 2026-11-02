---
name: mcp-binary-resource-mime-detector
description: Fast magic-number byte signature sniffing identifying MIME types on incoming Model Context Protocol resource payloads.
---

# MCP Binary Resource MIME Detector

## Objective
Ensure safe media deserialization in multimodal agent workflows by validating file headers against declared extensions before processing.

## Magic Number Signatures
- **PNG**: `\x89PNG\r\n\x1a\n`
- **JPEG**: `\xff\xd8\xff`
- **PDF**: `%PDF-`
- **WAV**: `RIFF....WAVE`
