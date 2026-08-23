# Q1 Agent Stack

**A versioned operating kit for multi-model AI development:** skills, agent roles, MCP configuration, verification rules, and install scripts in one repository.

[![License](https://img.shields.io/badge/license-AGPL--3.0-663399)](LICENSE) [![Shell](https://img.shields.io/badge/automation-shell-4EAA25)](https://www.gnu.org/software/bash/) [![Status](https://img.shields.io/badge/status-active-2E7D32)](#status)

## Why star this repository

Most AI workflows scatter prompts, tools, agent instructions, and setup notes across machines. This repository treats them as reviewed infrastructure: versioned, inspectable, and reproducible.

## What is here

- Agent roles with separation between implementation and verification
- MCP server configuration and integration notes
- Skills inventory and install scripts
- Model-routing guidance for architecture, implementation, and research work
- Source-driven, doubt-driven, adversarial, and structured-output rules
- ClickUp and GitHub workflow documentation

## Start here

```bash
git clone https://github.com/kreftamarcio/q1-agent-stack.git
cd q1-agent-stack
chmod +x *.sh
./install.sh
```

Review every script before execution. Optional installers add separate skill groups:

```bash
./install-ecc.sh
./install-loop-harness.sh
./install-vercel.sh
```

## Repository map

| Document | Purpose |
|---|---|
| [`ENGINEERING.md`](ENGINEERING.md) | Shared development and verification rules |
| [`MODEL_ROUTING.md`](MODEL_ROUTING.md) | Model-selection policy |
| [`MCP_ARCHITECTURE.md`](MCP_ARCHITECTURE.md) | MCP topology and setup |
| [`AGENTS.md`](AGENTS.md) | Agent roles and boundaries |
| [`SKILLS_MANIFEST.md`](SKILLS_MANIFEST.md) | Inventory of installed skills |
| [`CLICKUP_WORKFLOW.md`](CLICKUP_WORKFLOW.md) | Project-management integration |

## Design principle

```text
spec -> implementer -> independent verifier -> security gate -> deploy
```

Workers do not approve their own work. Missing evidence is surfaced, not filled with plausible text.

## Status

This is an infrastructure repository and evolving configuration set, not a benchmark or a hosted product. Counts and compatibility should be verified against the current manifest before use.

Built by [Marcio Krefta](https://github.com/kreftamarcio), self-taught software and AI developer.

## License

AGPL-3.0. Review the license before network deployment or redistribution.
