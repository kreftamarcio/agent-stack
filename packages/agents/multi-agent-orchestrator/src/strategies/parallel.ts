/**
 * Parallel Strategy
 *
 * Executes all agents simultaneously and collects results.
 * Useful when agents are independent and can reason about
 * the same input without needing each other's output.
 *
 * Use cases:
 * - Multi-model consensus (ask 3 models the same question, vote)
 * - Independent analysis (sentiment + entities + summary in parallel)
 * - Fan-out/fan-in patterns
 *
 * Performance characteristics:
 * - Latency: Max of all agent latencies (not sum)
 * - Tokens: Each agent processes the full input independently
 * - Fault tolerance: Configurable (fail-all or best-effort)
 */

import type { Agent, AgentResult } from '../core/agent.js';
import type { RunInput } from '../core/orchestrator.js';

export type AggregationStrategy = 'all' | 'first' | 'majority' | 'custom';
export type FailurePolicy = 'fail-fast' | 'best-effort' | 'require-all';

export interface ParallelConfig {
  maxConcurrency?: number;
  aggregation?: AggregationStrategy;
  failurePolicy?: FailurePolicy;
  timeout?: number;
  customAggregator?: (results: ParallelAgentResult[]) => unknown;
}

export interface ParallelAgentResult {
  agentName: string;
  status: 'fulfilled' | 'rejected' | 'timeout';
  result?: AgentResult;
  error?: Error;
  duration: number;
}

export interface ParallelResult {
  aggregatedOutput: unknown;
  agentResults: ParallelAgentResult[];
  totalTokens: { input: number; output: number };
  totalDuration: number;
  successCount: number;
  failureCount: number;
}

export async function executeParallel(
  agents: Agent[],
  input: RunInput,
  config: ParallelConfig = {}
): Promise<ParallelResult> {
  const {
    maxConcurrency = Infinity,
    aggregation = 'all',
    failurePolicy = 'best-effort',
    timeout = 30_000,
  } = config;

  const startTime = performance.now();
  const agentResults: ParallelAgentResult[] = [];

  // Execute with concurrency control
  const batches = chunk(agents, maxConcurrency);

  for (const batch of batches) {
    const batchResults = await Promise.allSettled(
      batch.map((agent) => executeWithTimeout(agent, input, timeout))
    );

    for (let i = 0; i < batchResults.length; i++) {
      const settled = batchResults[i];
      const agent = batch[i];
      const duration = performance.now() - startTime;

      if (settled.status === 'fulfilled') {
        agentResults.push({
          agentName: agent.name,
          status: 'fulfilled',
          result: settled.value,
          duration,
        });
      } else {
        const isTimeout = settled.reason?.message?.includes('timeout');
        agentResults.push({
          agentName: agent.name,
          status: isTimeout ? 'timeout' : 'rejected',
          error: settled.reason,
          duration,
        });

        if (failurePolicy === 'fail-fast') {
          throw new Error(
            `Parallel execution failed (fail-fast): Agent "${agent.name}" failed: ${settled.reason?.message}`
          );
        }
      }
    }
  }

  const successCount = agentResults.filter((r) => r.status === 'fulfilled').length;
  const failureCount = agentResults.length - successCount;

  if (failurePolicy === 'require-all' && failureCount > 0) {
    const failures = agentResults
      .filter((r) => r.status !== 'fulfilled')
      .map((r) => `${r.agentName}: ${r.error?.message}`)
      .join('; ');
    throw new Error(`Parallel execution incomplete (require-all): ${failures}`);
  }

  // Aggregate results
  const successfulResults = agentResults.filter((r) => r.status === 'fulfilled');
  let aggregatedOutput: unknown;

  switch (aggregation) {
    case 'all':
      aggregatedOutput = successfulResults.map((r) => ({
        agent: r.agentName,
        output: r.result!.output,
      }));
      break;
    case 'first':
      aggregatedOutput = successfulResults[0]?.result?.output ?? null;
      break;
    case 'majority':
      aggregatedOutput = computeMajority(successfulResults);
      break;
    case 'custom':
      if (!config.customAggregator) {
        throw new Error('Custom aggregation requires a customAggregator function');
      }
      aggregatedOutput = config.customAggregator(agentResults);
      break;
  }

  let totalInputTokens = 0;
  let totalOutputTokens = 0;

  for (const r of successfulResults) {
    if (r.result) {
      totalInputTokens += r.result.tokens.input;
      totalOutputTokens += r.result.tokens.output;
    }
  }

  return {
    aggregatedOutput,
    agentResults,
    totalTokens: { input: totalInputTokens, output: totalOutputTokens },
    totalDuration: performance.now() - startTime,
    successCount,
    failureCount,
  };
}

async function executeWithTimeout(
  agent: Agent,
  input: RunInput,
  timeout: number
): Promise<AgentResult> {
  return Promise.race([
    agent.execute(input.input, input.context ?? {}),
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(`Agent "${agent.name}" timeout after ${timeout}ms`)),
        timeout
      )
    ),
  ]);
}

function computeMajority(results: ParallelAgentResult[]): unknown {
  // Simple majority voting based on JSON-serialized output equality
  const votes = new Map<string, { count: number; value: unknown }>();

  for (const r of results) {
    const key = JSON.stringify(r.result?.output);
    const existing = votes.get(key);
    if (existing) {
      existing.count++;
    } else {
      votes.set(key, { count: 1, value: r.result?.output });
    }
  }

  let maxCount = 0;
  let majorityValue: unknown = null;

  for (const { count, value } of votes.values()) {
    if (count > maxCount) {
      maxCount = count;
      majorityValue = value;
    }
  }

  return majorityValue;
}

function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}
