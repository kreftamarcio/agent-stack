---
name: fact-checking-claim-extractor
description: Syntactic parsing and atomic proposition extraction converting unstructured generation outputs into verifiable claims.
---

# Fact-Checking Claim Extractor

## Objective
Deconstruct complex multi-sentence model outputs into independent, verifiable atomic facts for downstream automated retrieval verification.

## Extraction Rules
1. Split compound sentences on coordinating conjunctions (`and`, `but`, `whereas`).
2. Resolve coreferent pronouns (`it`, `they`, `the company`) to explicit named entities.
3. Output list of canonical subject-predicate-object triples.
