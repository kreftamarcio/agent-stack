# agent-supply-chain-firewall

Functional TypeScript MVP for inspecting agent skills, MCP bundles, prompts, packages, and manifests before admission.

## Implemented
- Content-addressed artifact identity with declared-digest verification.
- Static adversarial rules for prompt override, secret exfiltration, destructive process use, dynamic execution, sensitive file access, and encoded payloads.
- Zero-width normalization and basic obfuscation normalization.
- Version-to-version capability expansion detection.
- Fail-closed decisions: `admit`, `quarantine`, or `deny`.
- JSON CLI and adversarial Vitest suite.

## Run
```bash
npm install
npm run typecheck
npm test
npm run build
npm run scan -- scan-input.json
```

Exit codes: `0` admitted, `2` quarantined, `3` denied, `1` invalid input/runtime failure.

## Honest boundary
This MVP performs deterministic static inspection and admission policy. Sandbox detonation, provenance signatures, dependency graph scanning, SARIF, and prompt dataflow analysis remain roadmap work. No benchmark or detection-rate claim is made yet.
