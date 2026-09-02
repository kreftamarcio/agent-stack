/**
 * DAG (Directed Acyclic Graph) Strategy
 *
 * Executes agents based on a dependency graph. Agents with satisfied
 * dependencies run in parallel; agents with unmet dependencies wait.
 *
 * Algorithm:
 * 1. Build adjacency list from agent.dependsOn declarations
 * 2. Topological sort to determine execution layers
 * 3. Execute each layer in parallel (agents within a layer are independent)
 * 4. Pass accumulated context to dependent agents
 *
 * Use cases:
 * - Complex workflows where some agents are independent
 * - Fan-out/fan-in patterns (A -> B,C,D -> E)
 * - Conditional execution based on upstream results
 *
 * Performance characteristics:
 * - Latency: Sum of layer latencies (not sum of all agents)
 * - Optimal parallelism: Independent agents always run concurrently
 * - Fault isolation: One agent's failure only blocks its dependents
 */

import type { Agent, AgentResult } from '../core/agent.js';
import type { RunInput } from '../core/orchestrator.js';

export interface DAGNode {
  agent: Agent;
  dependencies: string[];
  layer: number;
}

export interface DAGLayer {
  layerIndex: number;
  agents: Agent[];
}

export interface DAGStepResult {
  agentName: string;
  layer: number;
  result: AgentResult;
  duration: number;
}

export interface DAGResult {
  outputs: Map<string, unknown>;
  steps: DAGStepResult[];
  layers: number;
  totalTokens: { input: number; output: number };
  totalDuration: number;
  criticalPath: string[];
}

/**
 * Performs Kahn's algorithm for topological sorting.
 * Returns agents grouped by execution layer.
 *
 * Throws if a cycle is detected (not a valid DAG).
 */
export function topologicalSort(agents: Agent[]): DAGLayer[] {
  const agentMap = new Map<string, Agent>();
  const inDegree = new Map<string, number>();
  const adjacency = new Map<string, string[]>(); // parent -> children

  // Build graph
  for (const agent of agents) {
    agentMap.set(agent.name, agent);
    inDegree.set(agent.name, agent.dependsOn.length);

    for (const dep of agent.dependsOn) {
      const children = adjacency.get(dep) ?? [];
      children.push(agent.name);
      adjacency.set(dep, children);
    }
  }

  // Validate: all dependencies must exist
  for (const agent of agents) {
    for (const dep of agent.dependsOn) {
      if (!agentMap.has(dep)) {
        throw new Error(
          `Agent "${agent.name}" depends on "${dep}" which doesn't exist in the agent pool. ` +
          `Available agents: ${agents.map((a) => a.name).join(', ')}`
        );
      }
    }
  }

  // Kahn's algorithm
  const layers: DAGLayer[] = [];
  const processed = new Set<string>();
  let remaining = agents.length;

  while (remaining > 0) {
    // Find all nodes with in-degree 0 (no unmet dependencies)
    const ready: Agent[] = [];

    for (const [name, degree] of inDegree.entries()) {
      if (degree === 0 && !processed.has(name)) {
        ready.push(agentMap.get(name)!);
      }
    }

    if (ready.length === 0) {
      // Cycle detected
      const unprocessed = agents
        .filter((a) => !processed.has(a.name))
        .map((a) => a.name);
      throw new Error(
        `Cycle detected in agent dependency graph. ` +
        `Agents involved: ${unprocessed.join(', ')}. ` +
        `Use sequential or parallel strategy instead.`
      );
    }

    layers.push({ layerIndex: layers.length, agents: ready });

    // Mark as processed and reduce in-degree of dependents
    for (const agent of ready) {
      processed.add(agent.name);
      remaining--;

      // Set in-degree to -1 to prevent re-processing
      inDegree.set(agent.name, -1);

      const children = adjacency.get(agent.name) ?? [];
      for (const child of children) {
        inDegree.set(child, (inDegree.get(child) ?? 1) - 1);
      }
    }
  }

  return layers;
}

/**
 * Computes the critical path (longest dependency chain).
 * Useful for understanding the theoretical minimum latency.
 */
export function computeCriticalPath(agents: Agent[]): string[] {
  const memo = new Map<string, string[]>();
  const agentMap = new Map(agents.map((a) => [a.name, a]));

  function longestPath(name: string): string[] {
    if (memo.has(name)) return memo.get(name)!;

    const agent = agentMap.get(name);
    if (!agent || agent.dependsOn.length === 0) {
      const path = [name];
      memo.set(name, path);
      return path;
    }

    let longest: string[] = [];
    for (const dep of agent.dependsOn) {
      const path = longestPath(dep);
      if (path.length > longest.length) {
        longest = path;
      }
    }

    const result = [...longest, name];
    memo.set(name, result);
    return result;
  }

  let globalLongest: string[] = [];
  for (const agent of agents) {
    const path = longestPath(agent.name);
    if (path.length > globalLongest.length) {
      globalLongest = path;
    }
  }

  return globalLongest;
}

export async function executeDAG(
  agents: Agent[],
  input: RunInput,
  options: {
    onLayerComplete?: (layer: number, results: DAGStepResult[]) => void;
    timeout?: number;
    abortSignal?: AbortSignal;
  } = {}
): Promise<DAGResult> {
  const startTime = performance.now();
  const layers = topologicalSort(agents);
  const criticalPath = computeCriticalPath(agents);
  const context: Record<string, unknown> = { ...input.context };
  const allSteps: DAGStepResult[] = [];
  let totalInputTokens = 0;
  let totalOutputTokens = 0;

  for (const layer of layers) {
    if (options.abortSignal?.aborted) {
      throw new Error(`DAG execution aborted at layer ${layer.layerIndex}`);
    }

    // Execute all agents in this layer in parallel
    const layerResults = await Promise.allSettled(
      layer.agents.map(async (agent) => {
        const agentStart = performance.now();

        // Build input from dependencies
        const agentInput = agent.dependsOn.length > 0
          ? JSON.stringify(
              Object.fromEntries(
                agent.dependsOn
                  .filter((dep) => dep in context)
                  .map((dep) => [dep, context[dep]])
              )
            )
          : input.input;

        const result = await agent.execute(agentInput, context);

        return {
          agentName: agent.name,
          layer: layer.layerIndex,
          result,
          duration: performance.now() - agentStart,
        } satisfies DAGStepResult;
      })
    );

    const layerSteps: DAGStepResult[] = [];

    for (let i = 0; i < layerResults.length; i++) {
      const settled = layerResults[i];
      const agent = layer.agents[i];

      if (settled.status === 'fulfilled') {
        layerSteps.push(settled.value);
        allSteps.push(settled.value);
        context[agent.name] = settled.value.result.output;
        totalInputTokens += settled.value.result.tokens.input;
        totalOutputTokens += settled.value.result.tokens.output;
      } else {
        throw new Error(
          `Agent "${agent.name}" failed in layer ${layer.layerIndex}: ${settled.reason?.message}`
        );
      }
    }

    options.onLayerComplete?.(layer.layerIndex, layerSteps);
  }

  return {
    outputs: new Map(allSteps.map((s) => [s.agentName, s.result.output])),
    steps: allSteps,
    layers: layers.length,
    totalTokens: { input: totalInputTokens, output: totalOutputTokens },
    totalDuration: performance.now() - startTime,
    criticalPath,
  };
}
