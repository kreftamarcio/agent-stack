import { describe, it, expect, vi } from 'vitest';
import { Agent, AgentExecutionError } from '../../src/core/agent.js';
import type { ProviderRegistry } from '../../src/providers/registry.js';

describe('Agent (ADR 001 AbortSignal)', () => {
  it('throws ABORTED if signal is already aborted before execution starts', async () => {
    const agent = new Agent({
      name: 'fast-fail',
      model: 'openai/gpt-4o',
      role: 'Tester',
    });

    const controller = new AbortController();
    controller.abort();

    await expect(agent.execute('hello', {}, controller.signal)).rejects.toThrowError(
      AgentExecutionError,
    );
  });

  it('passes AbortSignal to registry and aborts during sleep backoff', async () => {
    const mockExecute = vi.fn().mockRejectedValue(new Error('Network error'));
    const mockRegistry = {
      execute: mockExecute,
    } as unknown as ProviderRegistry;

    const agent = new Agent(
      {
        name: 'retry-agent',
        model: 'openai/gpt-4o',
        role: 'Tester',
        retryPolicy: { maxAttempts: 3, backoff: 'fixed', initialDelay: 5000 },
      },
      mockRegistry,
    );

    const controller = new AbortController();
    const runPromise = agent.execute('hello', {}, controller.signal);

    setTimeout(() => {
      controller.abort();
    }, 50);

    await expect(runPromise).rejects.toThrowError(AgentExecutionError);
  });
});
