---
name: subagent-task-delegation
description: Structured contract and payload specification for delegating tasks between parent agents and subagents.
---

# Subagent Task Delegation

## Objective
Standardize JSON payloads, handoff receipts, and result schemas when orchestrating hierarchical subagents.

## Contract Elements
- `task_id`: Unique trace identifier.
- `role`: Specialized subagent persona.
- `input_artifacts`: Paths to input data.
- `expected_outputs`: Schema validation requirements.
- `timeout_seconds`: Hard execution ceiling.
