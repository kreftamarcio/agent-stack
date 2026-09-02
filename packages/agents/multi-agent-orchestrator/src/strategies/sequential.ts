/**
 * Sequential Strategy
 *
 * Executes agents one after another in declaration order.
 * Each agent receives the output of the previous agent as input,
 * plus accumulated context from all prior agents.
 *
 * Use cases:
 * - Classification -> Action -> Validation chains
 * - Progressive refinement (draft -> review -> polish)
 * - Data enrichment pipelines
 *
 * Performance characteristics:
 * - Latency: Sum of all agent latencies (no parallelism)
 * - Tokens: Each agent only processes its own input
 * - Fault tolerance: Early failure stops the chain (fail-fast)
 */

import type { Agent, AgentResult } from '../core/agent.js';
import type { RunInput } from '../core/orchestrator.js';

export interface SequentialStepResult {
  agentName: string;
  result: AgentResult;
  inputReceived: string;
  contextSnapshot: Record<string, unknown>;
}

export interface SequentialResult {
  finalOutput: unknown;
  steps: SequentialStepResult[];
  totalTokens: { input: number; output: number };
  totalDuration: number;
}

export async function executeSequential(
  agents: Agent[],
  input: RunInput,
  options: {
    onStepComplete?: (step: SequentialStepResult) => void;
    abortSignal?: AbortSignal;
  } = {}
): Promise<SequentialResult> {
  const startTime = performance.now();
  const steps: SequentialStepResult[] = [];
  const context: Record<string, unknown> = { ...input.context };
  let currentInput = input.input;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;

  for (const agent of agents) {
    // Check for abort
    if (options.abortSignal?.aborted) {
      throw new Error(`Sequential execution aborted at agent: ${agent.name}`);
    }

    // Verify dependencies are satisfied
    for (const dep of agent.dependsOn) {
      if (!(dep in context)) {
        throw new Error(
          `Agent "${agent.name}" depends on "${dep}" but it hasn't executed yet. ` +
          `Check agent ordering or use DAG strategy for complex dependencies.`
        );
      }
    }

    const result = await agent.execute(currentInput, context);

    const stepResult: SequentialStepResult = {
      agentName: agent.name,
      result,
      inputReceived: currentInput,
      contextSnapshot: { ...context },
    };

    steps.push(stepResult);
    options.onStepComplete?.(stepResult);

    // Update context and input for next agent
    context[agent.name] = result.output;
    currentInput = typeof result.output === 'string'
      ? result.output
      : JSON.stringify(result.output);

    totalInputTokens += result.tokens.input;
    totalOutputTokens += result.tokens.output;
  }

  return {
    finalOutput: steps[steps.length - 1]?.result.output ?? null,
    steps,
    totalTokens: { input: totalInputTokens, output: totalOutputTokens },
    totalDuration: performance.now() - startTime,
  };
}
