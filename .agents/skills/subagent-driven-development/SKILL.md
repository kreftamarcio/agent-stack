---
name: subagent-driven-development
description: Methodological framework for decomposing complex development features across specialized subagent instances.
---

# Subagent-Driven Development (SDD)

## Objective
Prevent cognitive overload on a single LLM context by delegating subproblems to isolated, role-specialized subagents.

## Roles
1. **Researcher Subagent**: Explores repository symbols, dependencies, and external docs.
2. **Implementer Subagent**: Edits minimal targeted files and writes unit tests.
3. **Auditor Subagent**: Reviews git diffs and ensures compliance with project rules.
