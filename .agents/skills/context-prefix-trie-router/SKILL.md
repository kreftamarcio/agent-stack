---
name: context-prefix-trie-router
description: O(K) prefix trie routing for matching prompt queries against warm KV-cache nodes.
---

# Context Prefix Trie Router

## Objective
Accelerates prompt cache lookups to $O(K)$ time complexity (where $K$ is prefix token length) using a prefix trie data structure over token IDs.

## Algorithm
- Trie nodes store token branches.
- Terminal nodes point to cache cluster node IDs.
- Longest prefix matching identifies optimal cache anchor.
