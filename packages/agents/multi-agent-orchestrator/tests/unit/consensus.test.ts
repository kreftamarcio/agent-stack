import { describe, it, expect, vi } from 'vitest';
import {
  executeConsensus,
  resolveRequiredVotes,
  IncompleteConsensusError,
  type ConsensusConfig,
} from '../../src/strategies/consensus.js';
import { Agent } from '../../src/core/agent.js';
import type { RunInput } from '../../src/core/orchestrator.js';

const INPUT: RunInput = { input: 'is this safe?' };

/**
 * Agent with a stubbed execute, so nothing reaches a provider.
 *
 * `output: null` means the agent throws, which is how a non-voter is simulated:
 * a failed agent does not vote, but it stays in the electorate.
 */
function voter(name: string, output: unknown | null): Agent {
  const agent = new Agent({ name, model: 'test/mock', role: `Voter ${name}` });

  agent.execute = vi.fn(async () => {
    if (output === null) throw new Error(`${name} failed`);
    return { output, tokens: { input: 10, output: 5 } };
  });

  return agent;
}

function config(overrides: Partial<ConsensusConfig> = {}): ConsensusConfig {
  return { quorum: 'majority', ...overrides };
}

describe('executeConsensus', () => {
  describe('participation vs agreement', () => {
    it('never reports unanimous when an eligible agent did not vote', async () => {
      // The original defect: two agents fail, one group survives, and
      // `groups.length === 1` reported unanimity from a single vote.
      const result = await executeConsensus(
        [voter('a', 'approve'), voter('b', null), voter('c', null)],
        INPUT,
        config({ quorum: 'majority' }),
      );

      expect(result.status).not.toBe('unanimous');
      expect(result.participation).toBeCloseTo(1 / 3);
      expect(result.abstained).toEqual(['b', 'c']);
    });

    it('reports unanimous only with full participation and one group', async () => {
      const result = await executeConsensus(
        [voter('a', 'safe'), voter('b', 'safe'), voter('c', 'safe')],
        INPUT,
        config({ quorum: 'majority' }),
      );

      expect(result.status).toBe('unanimous');
      expect(result.decision).toBe('safe');
      expect(result.confidence).toBe(1);
      expect(result.participation).toBe(1);
      expect(result.dissenting).toEqual([]);
    });

    it('keeps an absent agent in the denominator', async () => {
      // 2 of 3 agree, but the third never voted. Its weight still counts, so
      // 2/3 clears a simple majority and does not clear a supermajority.
      const agents = () => [voter('a', 'safe'), voter('b', 'safe'), voter('c', null)];

      const majority = await executeConsensus(agents(), INPUT, config({ quorum: 'majority' }));
      expect(majority.status).toBe('majority');
      expect(majority.confidence).toBeCloseTo(2 / 3);

      const supermajority = await executeConsensus(
        agents(),
        INPUT,
        config({ quorum: 'supermajority' }),
      );
      expect(supermajority.status).toBe('majority');

      // Push it below two thirds: 2 of 4 eligible.
      const short = await executeConsensus(
        [voter('a', 'safe'), voter('b', 'safe'), voter('c', null), voter('d', null)],
        INPUT,
        config({ quorum: 'supermajority', requiredVotes: 2 }),
      );
      expect(short.status).toBe('fragmented');
      expect(short.decision).toBeNull();
    });
  });

  describe('quorum enforcement', () => {
    it('throws when fewer agents vote than requiredVotes', async () => {
      const run = executeConsensus(
        [voter('a', 'approve'), voter('b', null), voter('c', null)],
        INPUT,
        config({ requiredVotes: 2 }),
      );

      await expect(run).rejects.toBeInstanceOf(IncompleteConsensusError);
      await expect(run).rejects.toMatchObject({
        code: 'INCOMPLETE_CONSENSUS',
        receivedVotes: 1,
        requiredVotes: 2,
        eligibleVotes: 3,
      });
    });

    it('throws when every agent fails, instead of returning NaN confidence', async () => {
      await expect(
        executeConsensus([voter('a', null), voter('b', null)], INPUT, config()),
      ).rejects.toBeInstanceOf(IncompleteConsensusError);
    });

    it('enforces minQuorumPercentage alongside requiredVotes', async () => {
      // 2 of 4 voted, but 75% participation was demanded.
      await expect(
        executeConsensus(
          [voter('a', 'yes'), voter('b', 'yes'), voter('c', null), voter('d', null)],
          INPUT,
          config({ minQuorumPercentage: 0.75 }),
        ),
      ).rejects.toBeInstanceOf(IncompleteConsensusError);
    });

    it('treats unanimous quorum as implying full participation', async () => {
      await expect(
        executeConsensus(
          [voter('a', 'yes'), voter('b', 'yes'), voter('c', null)],
          INPUT,
          config({ quorum: 'unanimous' }),
        ),
      ).rejects.toBeInstanceOf(IncompleteConsensusError);
    });

    it('rejects an unsatisfiable quorum before running anything', () => {
      expect(() => resolveRequiredVotes(2, config({ requiredVotes: 3 }))).toThrow(
        /only 2 agent\(s\) are configured/,
      );
    });
  });

  describe('disagreement', () => {
    it('reports fragmented when no group clears the threshold', async () => {
      const result = await executeConsensus(
        [voter('a', 'A'), voter('b', 'B'), voter('c', 'C')],
        INPUT,
        config({ quorum: 'majority' }),
      );

      expect(result.status).toBe('fragmented');
      expect(result.decision).toBeNull();
      expect(result.consensusReached).toBe(false);
      expect(result.agreementGroups).toHaveLength(3);
    });

    it('fails unanimous quorum on a single dissenter', async () => {
      const result = await executeConsensus(
        [voter('a', 'yes'), voter('b', 'yes'), voter('c', 'no')],
        INPUT,
        config({ quorum: 'unanimous' }),
      );

      expect(result.status).toBe('fragmented');
      expect(result.dissenting).toEqual(['a', 'b', 'c']);
    });

    it('groups semantically equal objects regardless of key order', async () => {
      const result = await executeConsensus(
        [
          voter('a', { urgency: 3, category: 'billing' }),
          voter('b', { category: 'billing', urgency: 3 }),
        ],
        INPUT,
        config(),
      );

      expect(result.agreementGroups).toHaveLength(1);
      expect(result.status).toBe('unanimous');
    });
  });

  describe('weighted voting', () => {
    it('lets a heavier agent carry the decision', async () => {
      const result = await executeConsensus(
        [voter('gpt', 'complex'), voter('llama-a', 'simple'), voter('llama-b', 'simple')],
        INPUT,
        config({ quorum: 'weighted', weights: new Map([['gpt', 4]]) }),
      );

      // 4 of 6 eligible weight.
      expect(result.status).toBe('majority');
      expect(result.decision).toBe('complex');
      expect(result.dissenting).toEqual(['llama-a', 'llama-b']);
    });

    it('applies the tie-breaker only on an exact tie', async () => {
      const tied = await executeConsensus(
        [voter('a', 'A'), voter('b', 'B')],
        INPUT,
        config({ quorum: 'weighted', tieBreaker: 'b' }),
      );

      expect(tied.status).toBe('majority');
      expect(tied.decision).toBe('B');
    });

    it('does not let the tie-breaker win when there is no tie', async () => {
      // 'A' leads 2 to 1, so nothing is tied. The old implementation ran the
      // tie-breaker whenever the leader fell below 50% and would hand the
      // decision to the minority group here.
      const result = await executeConsensus(
        [voter('a', 'A'), voter('b', 'A'), voter('c', 'C'), voter('d', null), voter('e', null)],
        INPUT,
        config({ quorum: 'weighted', tieBreaker: 'c', requiredVotes: 3 }),
      );

      expect(result.status).toBe('fragmented');
      expect(result.decision).toBeNull();
    });

    it('rejects a zero weight', async () => {
      await expect(
        executeConsensus(
          [voter('a', 'yes'), voter('b', 'yes')],
          INPUT,
          config({ weights: new Map([['b', 0]]) }),
        ),
      ).rejects.toThrow(/non-positive voting weight/);
    });
  });

  describe('accounting', () => {
    it('sums tokens across voters only', async () => {
      const result = await executeConsensus(
        [voter('a', 'yes'), voter('b', 'yes'), voter('c', null)],
        INPUT,
        config(),
      );

      expect(result.totalTokens).toEqual({ input: 20, output: 10 });
      expect(result.votes).toHaveLength(2);
    });
  });
});
