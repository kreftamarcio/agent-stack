import { describe, it, expect, vi } from 'vitest';
import { Orchestrator, OrchestratorError } from '../../src/core/orchestrator.js';
import { Agent } from '../../src/core/agent.js';
import { CircuitBreaker } from '../../src/core/circuit-breaker.js';
import { ProviderRegistry } from '../../src/providers/registry.js';

interface MockAgentOptions {
  dependsOn?: string[];
  latencyMs?: number;
  shouldFail?: boolean;
  failAfter?: number;
  circuitBreaker?: CircuitBreaker;
  fallback?: (input: string, context: Record<string, unknown>) => Promise<string>;
}

// Mock agent that returns predictable results.
//
// circuitBreaker and fallback go through AgentConfig rather than being assigned
// afterwards, because both are readonly on Agent.
function createMockAgent(
  name: string,
  output: unknown,
  options: MockAgentOptions = {}
): Agent {
  let callCount = 0;

  const registry = new ProviderRegistry({
    providers: { openai: { apiKey: 'mock-key-for-test' } },
  });
  const agent = new Agent({
    name,
    model: 'test/mock',
    role: `Mock agent: ${name}`,
    // exactOptionalPropertyTypes rejects an explicit undefined on an optional
    // property, so spread conditionally instead of passing it through.
    ...(options.dependsOn !== undefined ? { dependsOn: options.dependsOn } : {}),
    ...(options.circuitBreaker !== undefined
      ? { circuitBreaker: options.circuitBreaker }
      : {}),
    ...(options.fallback !== undefined ? { fallback: options.fallback } : {}),
  }, registry);

  // Override execute with mock implementation.
  //
  // Note: this replaces the whole method, so the agent's retry policy, schema
  // gate and provider registry are all bypassed. Anything that asserts on retry
  // or validation behaviour needs to exercise Agent directly.
  agent.execute = vi.fn(async (_input: string, _context: Record<string, unknown>) => {
    callCount++;

    if (options.latencyMs) {
      await new Promise((r) => setTimeout(r, options.latencyMs));
    }

    if (options.shouldFail) {
      throw new Error(`Mock failure in agent: ${name}`);
    }

    if (options.failAfter && callCount > options.failAfter) {
      throw new Error(`Mock failure in agent: ${name} (after ${options.failAfter} calls)`);
    }

    return {
      output,
      tokens: { input: 100, output: 50 },
      metadata: { model: 'test/mock', duration: options.latencyMs ?? 0 },
    };
  });

  return agent;
}

describe('Orchestrator', () => {
  describe('construction', () => {
    it('should create an orchestrator with valid config', () => {
      const orchestrator = new Orchestrator({
        agents: [createMockAgent('test', 'hello')],
        strategy: 'sequential',
      });

      expect(orchestrator).toBeDefined();
    });

    it('should reject duplicate agent names', () => {
      expect(
        () =>
          new Orchestrator({
            agents: [createMockAgent('same', 'a'), createMockAgent('same', 'b')],
            strategy: 'sequential',
          })
      ).toThrow(/duplicate agent name/i);
    });

    it('should reject consensus strategy without a quorum config', () => {
      expect(
        () =>
          new Orchestrator({
            agents: [createMockAgent('voter', 'yes')],
            strategy: 'consensus',
          })
      ).toThrow(/requires a consensus config/i);
    });
  });

  describe('sequential execution', () => {
    it('should execute agents in order', async () => {
      const executionOrder: string[] = [];

      const agent1 = createMockAgent('first', 'result-1');
      const agent2 = createMockAgent('second', 'result-2');

      // Track execution order
      (agent1.execute as any).mockImplementation(async () => {
        executionOrder.push('first');
        return { output: 'result-1', tokens: { input: 10, output: 5 } };
      });
      (agent2.execute as any).mockImplementation(async () => {
        executionOrder.push('second');
        return { output: 'result-2', tokens: { input: 10, output: 5 } };
      });

      const orchestrator = new Orchestrator({
        agents: [agent1, agent2],
        strategy: 'sequential',
      });

      await orchestrator.run({ input: 'test input' });

      expect(executionOrder).toEqual(['first', 'second']);
    });

    it('should pass context between agents', async () => {
      const agent1 = createMockAgent('classifier', { intent: 'booking' });
      const agent2 = createMockAgent('executor', 'booked', { dependsOn: ['classifier'] });

      let receivedContext: Record<string, unknown> = {};
      (agent2.execute as any).mockImplementation(
        async (_input: string, context: Record<string, unknown>) => {
          receivedContext = context;
          return { output: 'booked', tokens: { input: 10, output: 5 } };
        }
      );

      const orchestrator = new Orchestrator({
        agents: [agent1, agent2],
        strategy: 'sequential',
      });

      await orchestrator.run({ input: 'book a table' });

      expect(receivedContext['classifier']).toEqual({ intent: 'booking' });
    });

    it('should include execution trace', async () => {
      const orchestrator = new Orchestrator({
        agents: [
          createMockAgent('a', 'output-a'),
          createMockAgent('b', 'output-b'),
        ],
        strategy: 'sequential',
      });

      const result = await orchestrator.run({ input: 'test' });

      expect(result.trace).toBeDefined();
      expect(result.trace.strategy).toBe('sequential');
      expect(result.trace.agents).toHaveLength(2);
      expect(result.trace.success).toBe(true);
      expect(result.trace.totalDuration).toBeGreaterThan(0);
    });
  });

  describe('parallel execution', () => {
    it('should execute all agents concurrently', async () => {
      const startTimes: number[] = [];

      const agents = [1, 2, 3].map((i) => {
        const agent = createMockAgent(`agent-${i}`, `result-${i}`, { latencyMs: 50 });
        (agent.execute as any).mockImplementation(async () => {
          startTimes.push(Date.now());
          await new Promise((r) => setTimeout(r, 50));
          return { output: `result-${i}`, tokens: { input: 10, output: 5 } };
        });
        return agent;
      });

      const orchestrator = new Orchestrator({
        agents,
        strategy: 'parallel',
      });

      const start = Date.now();
      await orchestrator.run({ input: 'test' });
      const duration = Date.now() - start;

      // Parallel execution should complete in ~50ms, not ~150ms
      expect(duration).toBeLessThan(120); // generous buffer for CI

      // All agents should start within ~10ms of each other
      const maxGap = Math.max(...startTimes) - Math.min(...startTimes);
      expect(maxGap).toBeLessThan(20);
    });

    it('should return partial success rather than throwing', async () => {
      const orchestrator = new Orchestrator({
        agents: [
          createMockAgent('ok', 'good'),
          createMockAgent('broken', null, { shouldFail: true }),
        ],
        strategy: 'parallel',
      });

      const result = await orchestrator.run({ input: 'test' });

      expect(result.output).toEqual(['good']);
      expect(result.failures).toHaveLength(1);
      expect(result.failures[0].agentName).toBe('broken');
      expect(result.failures[0].code).toBe('EXECUTION_FAILED');
      expect(result.trace.success).toBe(false);
    });
  });

  describe('error handling', () => {
    it('should abort the pipeline with an OrchestratorError', async () => {
      const orchestrator = new Orchestrator({
        agents: [createMockAgent('failing', null, { shouldFail: true })],
        strategy: 'sequential',
      });

      // The mock replaces execute, so Agent's retry policy never runs and the
      // surfaced error is the orchestrator's own wrapper, not a retry summary.
      await expect(orchestrator.run({ input: 'test' })).rejects.toThrow(
        OrchestratorError
      );
    });

    it('should record the failed agent and phase on the error', async () => {
      const orchestrator = new Orchestrator({
        agents: [createMockAgent('failing', null, { shouldFail: true })],
        strategy: 'sequential',
      });

      await expect(orchestrator.run({ input: 'test' })).rejects.toMatchObject({
        agentName: 'failing',
        phase: 'execution',
      });
    });
  });

  describe('circuit breaker integration', () => {
    it('should use the fallback when the circuit is open', async () => {
      const breaker = new CircuitBreaker({ threshold: 1, resetTimeout: 10_000 });
      breaker.recordFailure(); // Trip the breaker

      expect(breaker.isOpen).toBe(true);

      const agent = createMockAgent('protected', 'result', {
        circuitBreaker: breaker,
        fallback: async () => 'fallback-result',
      });

      const orchestrator = new Orchestrator({
        agents: [agent],
        strategy: 'sequential',
      });

      const result = await orchestrator.run({ input: 'test' });

      // No request should have been issued to the agent itself.
      expect(agent.execute).not.toHaveBeenCalled();
      expect(result.output).toBe('fallback-result');
      expect(result.trace.agents[0].status).toBe('circuit_open');
    });

    it('should throw when the circuit is open and no fallback exists', async () => {
      const breaker = new CircuitBreaker({ threshold: 1, resetTimeout: 10_000 });
      breaker.recordFailure();

      const orchestrator = new Orchestrator({
        agents: [
          createMockAgent('unprotected', 'result', { circuitBreaker: breaker }),
        ],
        strategy: 'sequential',
      });

      await expect(orchestrator.run({ input: 'test' })).rejects.toThrow(
        /circuit breaker open/i
      );
    });
  });

  describe('events', () => {
    it('should emit run:start and run:complete events', async () => {
      const events: string[] = [];

      const orchestrator = new Orchestrator({
        agents: [createMockAgent('test', 'output')],
        strategy: 'sequential',
      });

      orchestrator.on('run:start', () => events.push('start'));
      orchestrator.on('run:complete', () => events.push('complete'));

      await orchestrator.run({ input: 'test' });

      expect(events).toEqual(['start', 'complete']);
    });

    it('should emit run:error on failure', async () => {
      const errors: unknown[] = [];

      const orchestrator = new Orchestrator({
        agents: [createMockAgent('failing', null, { shouldFail: true })],
        strategy: 'sequential',
      });

      orchestrator.on('run:error', (e) => errors.push(e));

      try {
        await orchestrator.run({ input: 'test' });
      } catch {
        // Expected
      }

      expect(errors).toHaveLength(1);
    });
  });
});
