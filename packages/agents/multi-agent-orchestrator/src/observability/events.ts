/**
 * Event System
 *
 * Typed events emitted by the orchestrator at each lifecycle point.
 * Users subscribe to these events for logging, monitoring, alerting,
 * or custom side effects.
 *
 * Design decision: Events are synchronous (EventEmitter pattern) for
 * simplicity and zero-overhead when no listeners are attached.
 * Heavy event handlers should dispatch to async queues internally.
 *
 * CONTRACT DRIFT: the payloads below describe the intended contract, not
 * what Orchestrator currently emits. `run:start` is emitted as
 * `{ input, strategy }`, and `agent:retry`, `circuit:reset` and
 * `validation:fail` are never emitted at all. The emitter is not
 * parameterised by OrchestratorEvents, so nothing enforces this file.
 * Either type the emitter and align the payloads, or emit the missing
 * events. Documented here so the gap is visible rather than assumed.
 */

import type { MetricPoint } from './metrics.js';

export interface OrchestratorEvents {
  'run:start': RunStartEvent;
  'run:complete': RunCompleteEvent;
  'run:error': RunErrorEvent;
  'agent:start': AgentStartEvent;
  'agent:complete': AgentCompleteEvent;
  'agent:error': AgentErrorEvent;
  'agent:retry': AgentRetryEvent;
  'circuit:trip': CircuitTripEvent;
  'circuit:reset': CircuitResetEvent;
  'validation:fail': ValidationFailEvent;
}

export interface RunStartEvent {
  runId: string;
  input: string;
  strategy: string;
  agentCount: number;
  timestamp: number;
}

export interface RunCompleteEvent {
  runId: string;
  success: boolean;
  duration: number;
  totalTokens: { input: number; output: number };
  agentResults: Array<{
    name: string;
    status: 'success' | 'failed' | 'skipped';
    duration: number;
  }>;
  timestamp: number;
}

export interface RunErrorEvent {
  runId: string;
  error: Error;
  failedAgent: string;
  phase: string;
  timestamp: number;
}

export interface AgentStartEvent {
  runId: string;
  agentName: string;
  model: string;
  inputLength: number;
  timestamp: number;
}

export interface AgentCompleteEvent {
  runId: string;
  agentName: string;
  model: string;
  duration: number;
  tokens: { input: number; output: number };
  outputLength: number;
  timestamp: number;
}

export interface AgentErrorEvent {
  runId: string;
  agentName: string;
  model: string;
  error: Error;
  attempt: number;
  willRetry: boolean;
  timestamp: number;
}

export interface AgentRetryEvent {
  runId: string;
  agentName: string;
  attempt: number;
  maxAttempts: number;
  backoffMs: number;
  reason: string;
  timestamp: number;
}

export interface CircuitTripEvent {
  agentName: string;
  previousState: string;
  newState: string;
  failureCount: number;
  timestamp: number;
}

export interface CircuitResetEvent {
  agentName: string;
  downtime: number; // ms the circuit was open
  timestamp: number;
}

export interface ValidationFailEvent {
  runId: string;
  agentName: string;
  errors: string[];
  rawOutput: unknown;
  action: 'retry' | 'fallback' | 'escalate';
  timestamp: number;
}

/**
 * Type-safe event listener helper.
 * Usage:
 *
 * ```ts
 * const orchestrator = new Orchestrator({ ... });
 * orchestrator.on('agent:complete', (event: AgentCompleteEvent) => {
 *   logger.info(`Agent ${event.agentName} completed in ${event.duration}ms`);
 * });
 * ```
 */
export type EventHandler<T> = (event: T) => void;

export type EventName = keyof OrchestratorEvents;

/**
 * Anything that accepts a metric observation.
 *
 * Declared as the collector's input shape rather than a local structural
 * type, so MetricsCollector satisfies it without a cast and the two modules
 * cannot drift apart silently. `estimatedCost` is omitted because the
 * collector derives it from the pricing registry.
 */
export interface MetricSink {
  record(point: Omit<MetricPoint, 'estimatedCost'>): void;
}

/**
 * Pre-built event handlers for common use cases.
 */
export const handlers = {
  /**
   * Logs all events to console with structured format.
   */
  consoleLogger: {
    'run:start': (e: RunStartEvent) =>
      console.log(`[orchestrator] Run ${e.runId} started | strategy=${e.strategy} agents=${e.agentCount}`),
    'run:complete': (e: RunCompleteEvent) =>
      console.log(`[orchestrator] Run ${e.runId} ${e.success ? 'completed' : 'FAILED'} | ${e.duration.toFixed(0)}ms | tokens=${e.totalTokens.input + e.totalTokens.output}`),
    'agent:error': (e: AgentErrorEvent) =>
      console.warn(`[agent:${e.agentName}] Error (attempt ${e.attempt}): ${e.error.message}`),
    'circuit:trip': (e: CircuitTripEvent) =>
      console.warn(`[circuit] ${e.agentName}: ${e.previousState} -> ${e.newState} (${e.failureCount} failures)`),
  },

  /**
   * Collects metrics for external export.
   */
  metricsCollector: (collector: MetricSink) => ({
    'agent:complete': (e: AgentCompleteEvent): void => {
      const [provider = 'unknown', model = 'unknown'] = e.model.split('/');

      collector.record({
        timestamp: e.timestamp,
        runId: e.runId,
        agentName: e.agentName,
        provider,
        model,
        tokens: e.tokens,
        latencyMs: e.duration,
        success: true,
        retries: 0,
      });
    },
    'agent:error': (e: AgentErrorEvent): void => {
      if (e.willRetry) return;

      const [provider = 'unknown', model = 'unknown'] = e.model.split('/');

      collector.record({
        timestamp: e.timestamp,
        runId: e.runId,
        agentName: e.agentName,
        provider,
        model,
        tokens: { input: 0, output: 0 },
        latencyMs: 0,
        success: false,
        retries: e.attempt,
      });
    },
  }),
} as const;
