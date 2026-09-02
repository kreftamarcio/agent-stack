/**
 * Multi-Agent Orchestrator
 *
 * A TypeScript framework for building reliable, observable multi-agent
 * LLM systems with fault tolerance and cooperative task decomposition.
 *
 * @packageDocumentation
 */

// Core
export { Orchestrator, OrchestratorError } from './core/orchestrator.js';
export type {
  OrchestratorConfig,
  ExecutionTrace,
  AgentTrace,
  RunInput,
  RunResult,
  BranchFailure,
  Strategy,
} from './core/orchestrator.js';

export { Agent, AgentExecutionError } from './core/agent.js';
export type { AgentConfig, AgentResult, RetryPolicy } from './core/agent.js';

export { CircuitBreaker } from './core/circuit-breaker.js';
export type { CircuitBreakerConfig, CircuitState } from './core/circuit-breaker.js';

// The validation boundary between untrusted model output and application state.
// Documented as the core of the contract-first design, so it must be reachable.
export { SchemaGate, DEFAULT_GATE_CONFIG } from './core/schema-gate.js';
export type {
  SchemaGateConfig,
  GateOutcome,
  SchemaFailure,
  FieldIssue,
  RepairFn,
  GateTraceHooks,
} from './core/schema-gate.js';

export { StateManager, InMemoryAdapter, RedisAdapter } from './core/state-manager.js';
export type { StateAdapter, StateManagerConfig } from './core/state-manager.js';

// Strategies
export { executeSequential } from './strategies/sequential.js';
export type { SequentialResult, SequentialStepResult } from './strategies/sequential.js';

export { executeParallel } from './strategies/parallel.js';
export type {
  ParallelConfig,
  ParallelResult,
  ParallelAgentResult,
  AggregationStrategy,
  FailurePolicy,
} from './strategies/parallel.js';

export { executeDAG, topologicalSort, computeCriticalPath } from './strategies/dag.js';
export type { DAGNode, DAGLayer, DAGResult, DAGStepResult } from './strategies/dag.js';

// Consensus. IncompleteConsensusError propagates out of Orchestrator.run(), so
// it must be nameable by callers that need to distinguish an incomplete
// electorate from genuine disagreement.
export {
  executeConsensus,
  resolveRequiredVotes,
  IncompleteConsensusError,
} from './strategies/consensus.js';
export type {
  ConsensusConfig,
  ConsensusResult,
  ConsensusStatus,
  QuorumType,
  Vote,
  AgreementGroup,
} from './strategies/consensus.js';

// Providers
export { GroqProvider } from './providers/groq.js';
export type { GroqConfig } from './providers/groq.js';

export { OpenAIProvider } from './providers/openai.js';
export type { OpenAIConfig } from './providers/openai.js';

export { AnthropicProvider } from './providers/anthropic.js';
export type { AnthropicConfig } from './providers/anthropic.js';

export { ProviderRegistry } from './providers/registry.js';
export type {
  RegistryConfig,
  ProviderHealth,
  ProviderEntry,
  ProviderInstance,
  ProviderName,
  ChatMessage,
  CompletionOptions,
  CompletionUsage,
} from './providers/registry.js';

// Observability
export { Tracer } from './observability/tracer.js';
export type { Span, SpanEvent, TraceExport } from './observability/tracer.js';

export { MetricsCollector } from './observability/metrics.js';
export type {
  MetricPoint,
  AggregatedMetrics,
  AgentMetrics,
  ProviderMetrics,
} from './observability/metrics.js';

export type {
  OrchestratorEvents,
  RunStartEvent,
  RunCompleteEvent,
  RunErrorEvent,
  AgentStartEvent,
  AgentCompleteEvent,
  AgentErrorEvent,
  CircuitTripEvent,
  EventName,
  MetricSink,
} from './observability/events.js';
