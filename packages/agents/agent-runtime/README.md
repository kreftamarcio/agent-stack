# agent-runtime

**Bounded execution for AI agents in TypeScript.** Stop infinite loops, uncontrolled spend, unsafe tool calls, and untraceable failures before they become incidents.

[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6)](https://www.typescriptlang.org/) [![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933)](https://nodejs.org/) [![Status](https://img.shields.io/badge/status-WIP-F59E0B)](#status)

## Why this exists

A five-line agent loop has no budget, cancellation, loop detection, permissions, or evidence trail. This runtime makes those controls explicit.

## What is implemented

- Independent iteration, token, cost, and wall-clock budgets
- Exact repetition, cyclic-pattern, and no-progress detection
- Deny-by-default tool permission gate
- `AbortSignal` propagation and handler timeouts
- Structured execution traces and redaction hooks

> The permission gate prevents accidental or prompt-injected misuse of legitimate tools. It is not process isolation for malicious code.

## Core flow

```text
task -> budget check -> loop check -> inference -> permission gate -> tool -> trace -> terminate
```

## Verify locally

```bash
git clone https://github.com/sheenabrantleybfl8f-png/agent-runtime.git
cd agent-runtime
npm install
npm run typecheck
npm test
npm run build
```

## Good fit

Use this when you need an agent loop with explicit failure semantics, bounded resource use, cancellation, and forensic traces. Do not use it as a sandbox for untrusted binaries.

## Status

Work in progress. Core runtime controls are implemented; process isolation and a trace viewer remain roadmap work. The package is not presented as published to npm.

## Roadmap

- Process/container isolation for untrusted tools
- Checkpoint and resume
- Sub-agent budget inheritance
- Deterministic trace replay
- OpenTelemetry export

## Contributing

Reproducible bug cases and adversarial loop fixtures are especially useful. Open an issue with the smallest failing example.

## License

MIT
