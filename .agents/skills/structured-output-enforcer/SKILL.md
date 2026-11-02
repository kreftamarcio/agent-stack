---
name: structured-output-enforcer
description: Production-grade schema enforcement and resilient JSON repair patterns for structured AI responses.
---

# Structured Output Enforcer

## Objective
Guarantee 100% valid schema-conforming JSON responses using constrained decoding, Pydantic type models, and deterministic AST self-repair.

## Core Rules
1. **Pydantic / Zod First**: Never prompt for raw JSON without an explicit schema contract.
2. **Defensive Parsing**: In case of partial truncation, pass partial JSON through a repair parser before throwing fatal exceptions.
