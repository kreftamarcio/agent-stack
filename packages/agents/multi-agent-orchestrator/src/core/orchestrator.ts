import { EventEmitter } from 'eventemitter3';
import type { Agent } from './agent.js';
import type { ProviderRegistry } from '../providers/registry.js';
import { executeDAG as runDAG, type DAGResult } from '../strategies/dag.js';
import {
  executeConsensus as runConsensus,
  resolveRequiredVotes,
  type ConsensusConfig,
  type ConsensusResult,
  type ConsensusStatus,
} from '../strategies/consensus.js';

export type Strategy = 'sequential' | 'parallel' | 'dag' | 'consensus';

export interface OrchestratorConfig {
  agents: Agent[];
  strategy: Strategy;
  /**
   * Provider registry, attached to every agent that does not already have one.
   *
   * Injecting here keeps agent definitions free of wiring: an AgentConfig declares
   * what the agent is, not how it reaches a vendor.
   */
  registry?: ProviderRegistry;
  /**
   * @deprecated Ignored. Retry lives in Agent, driven by AgentConfig.retryPolicy.
   *
   * Accepted for source compatibility only: this value is never read. Setting it
   * has no effect on how many attempts an agent makes. Use
   * AgentConfig.retryPolicy instead, and expect this property to be removed in
   * the next breaking release.
   */
  maxRetries?: number;
  timeout?: number;
  /**
   * Upper bound on concurrent agent executions in the parallel strategy.
   *
   * Unbounded fan-out against a rate-limited provider converts a throughput
   * problem into a 429 storm, which is strictly worse: the requests are made,
   * rejected, and paid for in latency without producing results.
   */
  maxConcurrency?: number;
  /** Required when strategy is 'consensus'. Validated at construction. */
  consensus?: ConsensusConfig;
  onError?: (error: OrchestratorError) => void;
}

export interface ExecutionTrace {
  totalDuration: number;
  totalTokens: { input: number; output: number };
  agents: AgentTrace[];
  strategy: Strategy;
  success: boolean;
  /** Populated only by the DAG strategy. */
  dag?: { layers: number; criticalPath: string[] };
  /**
   * Populated only by the consensus strategy.
   *
   * `confidence` is an AGREEMENT ratio over eligible voting weight, not a
   * correctness probability. Read it together with `participation`: 0.5
   * agreement across every agent is disagreement, while 0.5 agreement at half
   * participation is mostly unavailability. Instances of the same model sharing
   * the same bias agree confidently and are wrong together, so low agreement is
   * a signal to escalate rather than a score to average away.
   */
  consensus?: {
    status: ConsensusStatus;
    confidence: number;
    participation: number;
    consensusReached: boolean;
    dissenting: string[];
    abstained: string[];
  };
}

export interface AgentTrace {
  name: string;
  duration: number;
  tokens: { input: number; output: number };
  status: 'success' | 'failed' | 'skipped' | 'circuit_open';
  /** Attempts beyond the first, as reported by the agent's own retry policy. */
  retries: number;
  error?: string;
  /** Provider that served the call. Answers "was this the fallback?" from the trace. */
  provider?: string;
  /** Repair attempts consumed by the schema gate, when a schema is declared. */
  repairAttempts?: number;
}

export interface RunInput {
  input: string;
  context?: Record<string, unknown>;
}

/** A branch that failed. Returned rather than thrown, so partial success is
 *  representable (SYSTEM_DESIGN.md invariant I7). */
export interface BranchFailure {
  agentName: string;
  code: 'EXECUTION_FAILED' | 'CIRCUIT_OPEN' | 'VALIDATION_FAILED' | 'TIMEOUT';
  message: string;
}

export interface RunResult<T = unknown> {
  output: T;
  trace: ExecutionTrace;
  /**
   * Non-empty when some branches failed while others succeeded.
   *
   * Callers must handle this. Collapsing partial success into a boolean forces a
   * choice between discarding good work and reporting success while data is
   * missing, and both are wrong.
   */
  failures: BranchFailure[];
}

export class OrchestratorError extends Error {
  constructor(
    message: string,
    public readonly agentName: string,
    public readonly phase: string,
    public readonly cause?: Error,
  ) {
    super(message);
    this.name = 'OrchestratorError';
  }
}

export class Orchestrator extends EventEmitter {
  private readonly agents: Agent[];
  private readonly strategy: Strategy;
  private readonly timeout: number;
  private readonly maxConcurrency: number;
  private readonly consensusConfig: ConsensusConfig | undefined;

  constructor(config: OrchestratorConfig) {
    super();

    if (config.agents.length === 0) {
      throw new Error('Orchestrator requires at least one agent');
    }

    // Fail at construction rather than at run time. A consensus run with no
    // quorum configured cannot be resolved, and discovering that mid-run means
    // the inference was already paid for.
    if (config.strategy === 'consensus') {
      if (!config.consensus) {
        throw new Error(
          'strategy "consensus" requires a consensus config specifying a quorum. ' +
            'Without it there is no rule for resolving disagreement.',
        );
      }

      // Same reasoning applied to the quorum itself: a threshold no roster can
      // reach is a configuration error, not a runtime outcome. Delegated to the
      // strategy so the rule has exactly one implementation.
      resolveRequiredVotes(config.agents.length, config.consensus);
    }

    const duplicates = config.agents
      .map((a) => a.name)
      .filter((name, index, all) => all.indexOf(name) !== index);

    if (duplicates.length > 0) {
      throw new Error(
        `Duplicate agent name(s): ${[...new Set(duplicates)].join(', ')}. ` +
          'Context and DAG dependencies are keyed by name, so duplicates make ' +
          'resolution ambiguous.',
      );
    }

    // Attach the shared registry to agents that were declared without one. An
    // agent that already has its own keeps it, which allows a single run to mix
    // registries when that is genuinely intended.
    if (config.registry) {
      for (const agent of config.agents) {
        if (!agent.hasRegistry) agent.attachRegistry(config.registry);
      }
    }

    // Fail fast on unwired agents. Discovering this mid-run means earlier agents
    // already spent tokens on a run that cannot complete, and the cheapest place
    // to catch a configuration error is before the first inference.
    const unwired = config.agents.filter((agent) => !agent.hasRegistry).map((a) => a.name);

    if (unwired.length > 0) {
      throw new Error(
        `Agent(s) [${unwired.join(', ')}] have no ProviderRegistry. Pass one as ` +
          'OrchestratorConfig.registry, or to the Agent constructor. Without it the ' +
          'run would fail on the first model call after spending tokens on any ' +
          'agents that ran before it.',
      );
    }

    this.agents = config.agents;
    this.strategy = config.strategy;
    this.timeout = config.timeout ?? 30_000;
    this.maxConcurrency = Math.max(1, config.maxConcurrency ?? 4);
    this.consensusConfig = config.consensus;
  }

  async run(input: RunInput): Promise<RunResult> {
    const startTime = performance.now();
    const agentTraces: AgentTrace[] = [];
    const failures: BranchFailure[] = [];

    let output: unknown;
    let dagMeta: ExecutionTrace['dag'];
    let consensusMeta: ExecutionTrace['consensus'];

    this.emit('run:start', { input, strategy: this.strategy });

    try {
      switch (this.strategy) {
        case 'sequential':
          output = await this.executeSequential(input, agentTraces);
          break;

        case 'parallel':
          output = await this.executeParallel(input, agentTraces, failures);
          break;

        case 'dag': {
          const result = await this.executeDAG(input, agentTraces);
          output = Object.fromEntries(result.outputs);
          dagMeta = { layers: result.layers, criticalPath: result.criticalPath };
          break;
        }

        case 'consensus': {
          const result = await this.executeConsensus(input, agentTraces, failures);
          output = result.decision;
          consensusMeta = {
            status: result.status,
            confidence: result.confidence,
            participation: result.participation,
            consensusReached: result.consensusReached,
            dissenting: result.dissenting,
            abstained: result.abstained,
          };
          break;
        }
      }
    } catch (error) {
      this.emit('run:error', { error });
      throw error;
    }

    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    for (const trace of agentTraces) {
      totalInputTokens += trace.tokens.input;
      totalOutputTokens += trace.tokens.output;
    }

    const executionTrace: ExecutionTrace = {
      totalDuration: performance.now() - startTime,
      totalTokens: { input: totalInputTokens, output: totalOutputTokens },
      agents: agentTraces,
      strategy: this.strategy,
      success: failures.length === 0 && agentTraces.every((t) => t.status === 'success'),
      ...(dagMeta ? { dag: dagMeta } : {}),
      ...(consensusMeta ? { consensus: consensusMeta } : {}),
    };

    this.emit('run:complete', { trace: executionTrace, failures });

    return { output, trace: executionTrace, failures };
  }

  /**
   * Pipeline. Each stage receives the previous stage's output.
   *
   * Retry lives in Agent, adjacent to the call it protects and driven by the
   * agent's declared retryPolicy. This method used to run its own retry loop on
   * top, which meant a maxAttempts of 3 could produce up to nine calls and the
   * declared policy was silently overridden.
   */
  private async executeSequential(input: RunInput, traces: AgentTrace[]): Promise<unknown> {
    let currentInput = input.input;
    const context: Record<string, unknown> = { ...input.context };

    for (const agent of this.agents) {
      const agentStart = performance.now();

      if (agent.circuitBreaker?.isOpen) {
        traces.push({
          name: agent.name,
          duration: 0,
          tokens: { input: 0, output: 0 },
          status: 'circuit_open',
          retries: 0,
        });

        if (agent.fallback) {
          currentInput = await agent.fallback(currentInput, context);
          continue;
        }

        throw new OrchestratorError(
          `Circuit breaker open for agent: ${agent.name}`,
          agent.name,
          'circuit_check',
        );
      }

      try {
        // Agent applies its own retry policy and routes output through its schema
        // gate. No validation is repeated here: two validators for one contract is
        // the drift SYSTEM_DESIGN warns about, and the gate returns a parsed value
        // while a second safeParse would assert against the already-parsed result.
        const result = await agent.execute(currentInput, context);

        agent.circuitBreaker?.recordSuccess();

        traces.push({
          name: agent.name,
          duration: performance.now() - agentStart,
          tokens: result.tokens,
          status: 'success',
          retries: this.attemptsFrom(result.metadata),
          ...this.provenanceFrom(result.metadata),
        });

        currentInput =
          typeof result.output === 'string' ? result.output : JSON.stringify(result.output);

        context[agent.name] = result.output;
      } catch (error) {
        const lastError = error instanceof Error ? error : new Error(String(error));
        agent.circuitBreaker?.recordFailure();

        traces.push({
          name: agent.name,
          duration: performance.now() - agentStart,
          tokens: { input: 0, output: 0 },
          status: 'failed',
          retries: 0,
          error: lastError.message,
        });

        // A downstream stage fed a missing upstream result produces confident
        // nonsense, so the pipeline aborts rather than continuing.
        throw new OrchestratorError(
          `Agent ${agent.name} failed`,
          agent.name,
          'execution',
          lastError,
        );
      }
    }

    return currentInput;
  }

  /**
   * Bounded fan-out with partial success.
   *
   * Returns every successful output and records every failure. The caller decides
   * whether the partial set is sufficient, because only the caller knows whether
   * three of five documents is an acceptable summary.
   */
  private async executeParallel(
    input: RunInput,
    traces: AgentTrace[],
    failures: BranchFailure[],
  ): Promise<unknown[]> {
    const outputs: unknown[] = [];
    let cursor = 0;

    const worker = async (): Promise<void> => {
      for (;;) {
        const index = cursor++;
        const agent = this.agents[index];
        if (!agent) return;

        const agentStart = performance.now();

        if (agent.circuitBreaker?.isOpen) {
          traces.push({
            name: agent.name,
            duration: 0,
            tokens: { input: 0, output: 0 },
            status: 'circuit_open',
            retries: 0,
          });
          failures.push({
            agentName: agent.name,
            code: 'CIRCUIT_OPEN',
            message: `Circuit open; no request issued for ${agent.name}`,
          });
          continue;
        }

        try {
          const result = await agent.execute(input.input, input.context ?? {});

          agent.circuitBreaker?.recordSuccess();

          traces.push({
            name: agent.name,
            duration: performance.now() - agentStart,
            tokens: result.tokens,
            status: 'success',
            retries: this.attemptsFrom(result.metadata),
            ...this.provenanceFrom(result.metadata),
          });

          outputs.push(result.output);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          agent.circuitBreaker?.recordFailure();

          // Schema failures are distinguished from transport failures, because the
          // remedy differs: one needs a prompt or schema change, the other needs
          // the provider to recover.
          const code: BranchFailure['code'] =
            error instanceof Error && 'code' in error && error.code === 'SCHEMA_INVALID'
              ? 'VALIDATION_FAILED'
              : 'EXECUTION_FAILED';

          traces.push({
            name: agent.name,
            duration: performance.now() - agentStart,
            tokens: { input: 0, output: 0 },
            status: 'failed',
            retries: 0,
            error: message,
          });

          // Recorded, not thrown. One failed branch must not discard the work of
          // the branches that succeeded.
          failures.push({ agentName: agent.name, code, message });
        }
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(this.maxConcurrency, this.agents.length) }, worker),
    );

    return outputs;
  }

  /**
   * Delegates to the DAG strategy: Kahn topological layering, longest-path
   * critical path, per-layer parallel execution.
   *
   * Layering uses the longest path from a root, not the shortest: a node must wait
   * for its slowest-to-become-available dependency, so scheduling it earlier would
   * violate the ordering.
   */
  private async executeDAG(input: RunInput, traces: AgentTrace[]): Promise<DAGResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    try {
      const result = await runDAG(this.agents, input, {
        abortSignal: controller.signal,
        timeout: this.timeout,
        onLayerComplete: (layer, steps) => this.emit('dag:layer', { layer, steps }),
      });

      for (const step of result.steps) {
        traces.push({
          name: step.agentName,
          duration: step.duration,
          tokens: step.result.tokens,
          status: 'success',
          retries: this.attemptsFrom(step.result.metadata),
          ...this.provenanceFrom(step.result.metadata),
        });
      }

      return result;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Delegates to the consensus strategy: parallel voting with weighted quorum.
   *
   * An agent that does not vote is recorded as a failure, because the decision
   * rested on a smaller electorate than configured. Quorum itself is computed
   * over the configured roster inside the strategy, so an absent vote counts
   * against the winner rather than shrinking the denominator.
   */
  private async executeConsensus(
    input: RunInput,
    traces: AgentTrace[],
    failures: BranchFailure[],
  ): Promise<ConsensusResult> {
    const result = await runConsensus(this.agents, input, {
      ...this.consensusConfig!,
      timeout: this.consensusConfig?.timeout ?? this.timeout,
    });

    for (const vote of result.votes) {
      traces.push({
        name: vote.agentName,
        duration: vote.latencyMs,
        tokens: vote.tokens,
        status: 'success',
        retries: 0,
      });
    }

    for (const agentName of result.abstained) {
      traces.push({
        name: agentName,
        duration: 0,
        tokens: { input: 0, output: 0 },
        status: 'failed',
        retries: 0,
        error: 'did not return a vote',
      });
      failures.push({
        agentName,
        code: 'EXECUTION_FAILED',
        message:
          `${agentName} did not vote; participation was ` +
          `${(result.participation * 100).toFixed(0)}% of the configured roster`,
      });
    }

    if (!result.consensusReached) {
      this.emit('consensus:unresolved', {
        status: result.status,
        confidence: result.confidence,
        participation: result.participation,
        groups: result.agreementGroups.length,
        dissenting: result.dissenting,
      });
    }

    return result;
  }

  /** Attempts beyond the first, read from agent metadata. */
  private attemptsFrom(metadata: Record<string, unknown> | undefined): number {
    const attempts = metadata?.attempts;
    return typeof attempts === 'number' ? Math.max(0, attempts - 1) : 0;
  }

  /**
   * Provider and repair counts, surfaced onto the trace.
   *
   * Spread conditionally because exactOptionalPropertyTypes rejects an explicit
   * undefined on an optional property.
   */
  private provenanceFrom(
    metadata: Record<string, unknown> | undefined,
  ): { provider?: string; repairAttempts?: number } {
    const provider = metadata?.provider;
    const repairAttempts = metadata?.repairAttempts;

    return {
      ...(typeof provider === 'string' ? { provider } : {}),
      ...(typeof repairAttempts === 'number' ? { repairAttempts } : {}),
    };
  }
}
