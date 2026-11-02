---
name: subagent-swarm-orchestrator
description: Fan-out and fan-in coordination patterns for parallel, isolated, task-specialized subagents.
---

# Subagent Swarm Orchestrator

## Objective
Distribute complex engineering challenges across specialized subagent instances (Researcher, Coder, Reviewer, Tester) operating in concurrent worktrees.

## Communication Topologies
1. **Hierarchical (Supervisor-Worker)**:
   - Supervisor decomposes objectives into independent sub-tasks.
   - Workers report back via discrete JSON payloads.
2. **Peer Review Pipeline**:
   - Worker A implements feature -> Worker B audits diff -> Worker C validates CI.

## Anti-Deadlock Rules
- Maximum recursion depth: 3 levels.
- Strict timeout per subagent invocation (default: 120s).
