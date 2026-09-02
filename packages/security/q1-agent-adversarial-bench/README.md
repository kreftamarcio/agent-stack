# Q1 Agent Adversarial Bench

**Open adapters and reproducible adversarial scenarios for agent security, verification, replay, state, and bounded self-improvement.**

## Implemented adapters

### Q1 MVPs
`q1-firewall`, `q1-verification`, `q1-replay`, `q1-state`, `q1-runtime`

### Global references
- `nvidia-skillspector`: real static CLI scan with JSON parsing
- `mcp-trace`: real CLI inspection of a schema-valid NDJSON recording
- `open-gitagent`: real credentialed CLI execution in an isolated temporary repository
- `prime-agent`: real JSON event-stream CLI execution, explicitly opt-in because it consumes model access
- `deepverifier`: real trajectory command adapter, explicitly opt-in and configured through a command template because upstream requires provider credentials and project-specific paths

## Honest support behavior

An adapter returns support only when its binary and required credentials/configuration are present. Missing runtimes become visible unsupported cases; they are never converted into passes.

The `Global Leader Adapters` workflow runs SkillSpector and MCP Trace without model credentials. GitAgent, Prime Agent, and DeepVerifier run only when `RUN_ONLINE_LEADER_BENCHMARKS=true` and their required variables/secrets are configured.

## Run locally

```bash
npm install
npm run typecheck
npm test
npm run build

SKILLSPECTOR_BIN=skillspector \
MCP_TRACE_CLI='node ../mcp-trace/dist/cli.js' \
npm run bench
```

Results are written under `results/` as raw JSON and Markdown. No global leader is declared superior until a pinned, successful run produces those files.
