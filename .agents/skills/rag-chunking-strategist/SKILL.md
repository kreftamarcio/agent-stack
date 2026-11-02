---
name: rag-chunking-strategist
description: High-accuracy semantic chunking, recursive boundary splitting, and metadata enrichment for retrieval systems.
---

# RAG Chunking Strategist

## Objective
Eliminate context severance and orphan references in vector embeddings by utilizing AST-aware and markdown-aware recursive splitting.

## Standards
1. Split by semantic boundaries (H2, H3, functions, classes), not arbitrary token offsets.
2. Maintain 10-15% contextual overlap between contiguous windows.
3. Inject breadcrumb metadata headers into every chunk payload.
