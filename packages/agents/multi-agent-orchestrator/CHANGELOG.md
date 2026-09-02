# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-07-17

### Added

- **Core orchestrator engine** with strategy pattern for flexible execution modes
- **Agent base class** with lifecycle hooks, schema validation (Zod), and fallback support
- **Circuit breaker** implementation with three states (closed/open/half-open) and configurable thresholds
- **State manager** with adapter pattern (InMemory + Redis adapters)
- **Provider Registry** with model routing, health checks, and automatic fallback chains

#### Strategies
- **Sequential**: Linear agent chains with inter-agent context passing
- **Parallel**: Concurrent execution with configurable concurrency, majority voting, timeout handling
- **DAG**: Topological sort (Kahn's algorithm), parallel layer execution, critical path computation
- **Consensus**: Multi-model voting with majority/supermajority/unanimous/weighted quorum

#### Providers
- **Groq**: Rate limiting, retry with backoff, latency metrics
- **OpenAI**: Structured outputs, tool calling, token budget management
- **Anthropic**: XML mode support, 200K context handling

#### Observability
- **Tracer**: Span tree collection, multiple export formats (JSON, human-readable, OTel-compatible)
- **Metrics collector**: Token budgeting, latency percentiles (p50/p95/p99), cost estimation per provider
- **Typed event system**: Full lifecycle events with pre-built handlers

#### Testing
- Circuit breaker unit tests (state transitions, callbacks, timing)
- DAG topological sort tests (cycles, diamond patterns, missing deps)
- Consensus voting tests (all quorum types, weighted voting, ties)

#### Documentation
- Comprehensive README with architecture diagrams, design decisions comparison table
- Architecture Decision Records (6 ADRs with trade-offs)
- Performance benchmarks document
- Three runnable examples (basic chain, content moderation, DAG enrichment)
- Contributing guidelines with code standards

#### Infrastructure
- GitHub Actions CI (Node 20+22 matrix, typecheck, lint, coverage)
- Strict TypeScript configuration (exactOptionalPropertyTypes, noImplicitReturns)
- ESLint with typescript-eslint strict rules
- Vitest with 80% coverage thresholds

### Architecture Decisions

- Strategy pattern over graph DSL (ADR-001)
- Circuit breakers at agent level (ADR-002)
- Zod for output validation (ADR-003)
- Provider adapter pattern (ADR-004)
- Event-driven observability (ADR-005)
- TypeScript-first, no Python (ADR-006)
