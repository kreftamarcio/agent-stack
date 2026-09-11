# Architecture

## Pipeline
`ingest -> normalize -> hash -> provenance graph -> static analysis -> prompt dataflow -> sandbox detonation -> policy -> admit | quarantine`

## Components
- Artifact adapters: MCP server, skill, prompt bundle, package, manifest.
- Canonicalizer: stable representation and content identity.
- ProvenanceGraph: source, signer, parent, dependency, build step, attestation.
- CapabilityExtractor: network, secrets, filesystem, process, browser, tool permissions.
- StaticScanner: code, manifest, YARA-style, dependency and secret checks.
- PromptFlowAnalyzer: instruction-to-sink paths and trust-boundary crossings.
- DetonationRunner: controlled execution with syscall/network/tool telemetry.
- AdmissionController: policy decision with explainable findings.

## Core invariant
No artifact executes before identity, requested capability, evidence, and policy decision are known.
