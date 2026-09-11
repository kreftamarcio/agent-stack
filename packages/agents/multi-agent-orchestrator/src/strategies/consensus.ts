/**
 * Consensus Strategy
 *
 * Multiple agents process the same input independently, then their outputs
 * are compared to reach a consensus. Useful for high-stakes decisions where
 * a single model's hallucination could be costly.
 *
 * Voting mechanisms:
 * - Majority: more than half of eligible weight
 * - Supermajority: at least two thirds of eligible weight
 * - Unanimous: every eligible agent voted, and they all agreed
 * - Weighted: agents carry different voting power, still measured against
 *   eligible weight
 *
 * INVARIANT: the denominator is the configured weight of every ELIGIBLE agent,
 * never the weight of the agents that happened to respond. An agent that fails
 * does not vote, and its absence must count against the winner rather than
 * shrinking the electorate. Otherwise a sole survivor is trivially unanimous.
 *
 * INVARIANT: participation is a precondition, not a statistic. Below the
 * configured quorum this throws IncompleteConsensusError rather than returning
 * a decision, because a decision derived from two of nine voters is not the
 * decision the caller asked for.
 *
 * INVARIANT: `confidence` is an AGREEMENT ratio. Instances of the same model
 * sharing the same bias agree confidently and are wrong together, so low
 * agreement is a signal to escalate, not a score to average away.
 *
 * Performance characteristics:
 * - Latency: Max of all agent latencies (parallel execution)
 * - Cost: N * single-agent cost (trades money for reliability)
 */

import type { Agent } from '../core/agent.js';
import type { RunInput } from '../core/orchestrator.js';

export type QuorumType = 'majority' | 'supermajority' | 'unanimous' | 'weighted';

/**
 * Outcome of a vote that met quorum.
 *
 * - `unanimous`: every eligible agent voted and produced the same output
 * - `majority`: the winning group cleared the configured threshold
 * - `fragmented`: quorum was met, but no group cleared the threshold. There is
 *   no decision, and `decision` is null.
 */
export type ConsensusStatus = 'unanimous' | 'majority' | 'fragmented';

export interface ConsensusConfig {
  quorum: QuorumType;
  /** agentName -> voting weight. Defaults to 1 for any agent not listed. */
  weights?: Map<string, number>;
  /** Agent whose group wins an exact tie. Only consulted on a genuine tie. */
  tieBreaker?: string;
  /**
   * Minimum number of agents that must return a vote, as an absolute count.
   * Below this, IncompleteConsensusError is thrown. Defaults to 1.
   */
  requiredVotes?: number;
  /**
   * Minimum participation as a fraction of eligible agents, 0 to 1. Combined
   * with requiredVotes by taking whichever demands more voters.
   */
  minQuorumPercentage?: number;
  timeout?: number;
}

export interface Vote {
  agentName: string;
  output: unknown;
  serialized: string; // JSON for comparison
  weight: number;
  latencyMs: number;
  tokens: { input: number; output: number };
}

export interface ConsensusResult {
  /** Null when status is 'fragmented': no group cleared the threshold. */
  decision: unknown;
  status: ConsensusStatus;
  /** Winning group weight over ELIGIBLE weight. Agreement, not correctness. */
  confidence: number;
  /** Voters over eligible agents. Distinguishes disagreement from unavailability. */
  participation: number;
  consensusReached: boolean;
  votes: Vote[];
  agreementGroups: AgreementGroup[];
  totalTokens: { input: number; output: number };
  totalDuration: number;
  /** Agents that voted for a losing group. Excludes agents that never voted. */
  dissenting: string[];
  /** Eligible agents that returned no vote at all. */
  abstained: string[];
}

export interface AgreementGroup {
  output: unknown;
  serialized: string;
  voters: string[];
  totalWeight: number;
  /** Share of ELIGIBLE weight, so groups need not sum to 1 when agents fail. */
  percentage: number;
}

/**
 * Thrown when too few agents returned a vote to resolve the configured quorum.
 *
 * This is a distinct failure from disagreement: the electorate was incomplete,
 * so no threshold can be evaluated honestly.
 */
export class IncompleteConsensusError extends Error {
  readonly code = 'INCOMPLETE_CONSENSUS';

  constructor(
    readonly receivedVotes: number,
    readonly requiredVotes: number,
    readonly eligibleVotes: number,
    readonly abstained: string[],
  ) {
    super(
      `Consensus received ${receivedVotes} of ${requiredVotes} required vote(s) ` +
        `from ${eligibleVotes} eligible agent(s). ` +
        `No vote from: ${abstained.join(', ') || '(none)'}.`,
    );
    this.name = 'IncompleteConsensusError';
  }
}

export async function executeConsensus(
  agents: Agent[],
  input: RunInput,
  config: ConsensusConfig,
): Promise<ConsensusResult> {
  const startTime = performance.now();
  const timeout = config.timeout ?? 30_000;

  const requiredVotes = resolveRequiredVotes(agents.length, config);

  // Execute all agents in parallel.
  //
  // KNOWN GAP: Promise.race resolves the wait, it does not cancel the work. The
  // agent, its retries and the underlying fetch keep running after a timeout.
  // Fixed by ADR-001 (structured cancellation), which changes Agent.execute's
  // signature and is therefore a separate change.
  const results = await Promise.allSettled(
    agents.map(async (agent) => {
      const agentStart = performance.now();

      const result = await Promise.race([
        agent.execute(input.input, input.context ?? {}),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`Consensus timeout for ${agent.name}`)), timeout),
        ),
      ]);

      return {
        agentName: agent.name,
        result,
        latencyMs: performance.now() - agentStart,
      };
    }),
  );

  // Eligible weight is fixed before any agent runs. This is the whole fix: a
  // failed agent's weight stays in the denominator.
  const eligibleWeight = agents.reduce(
    (sum, agent) => sum + weightOf(agent.name, config),
    0,
  );

  const votes: Vote[] = [];

  for (let i = 0; i < results.length; i++) {
    const settled = results[i];
    const agent = agents[i];
    if (!settled || !agent) continue;

    if (settled.status === 'fulfilled') {
      const { result, latencyMs } = settled.value;
      votes.push({
        agentName: agent.name,
        output: result.output,
        serialized: serializeForComparison(result.output),
        weight: weightOf(agent.name, config),
        latencyMs,
        tokens: result.tokens,
      });
    }
  }

  const voted = new Set(votes.map((v) => v.agentName));
  const abstained = agents.filter((a) => !voted.has(a.name)).map((a) => a.name);

  if (votes.length < requiredVotes) {
    throw new IncompleteConsensusError(
      votes.length,
      requiredVotes,
      agents.length,
      abstained,
    );
  }

  const groups = groupVotes(votes, eligibleWeight);
  const resolution = resolve(groups, votes.length, agents.length, config, eligibleWeight);

  const winnerVoters = new Set(resolution.winner?.voters ?? []);
  const dissenting = votes
    .filter((v) => !winnerVoters.has(v.agentName))
    .map((v) => v.agentName);

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  for (const vote of votes) {
    totalInputTokens += vote.tokens.input;
    totalOutputTokens += vote.tokens.output;
  }

  return {
    decision: resolution.winner?.output ?? null,
    status: resolution.status,
    // eligibleWeight cannot be zero here: requiredVotes >= 1 guarantees at least
    // one eligible agent, and every agent contributes at least weight 1.
    confidence: (groups[0]?.totalWeight ?? 0) / eligibleWeight,
    participation: votes.length / agents.length,
    consensusReached: resolution.status !== 'fragmented',
    votes,
    agreementGroups: groups,
    totalTokens: { input: totalInputTokens, output: totalOutputTokens },
    totalDuration: performance.now() - startTime,
    dissenting,
    abstained,
  };
}

/**
 * Minimum voters required, validated against the roster.
 *
 * Rejects an unsatisfiable configuration up front: demanding more votes than
 * there are agents can never succeed, and discovering that after paying for
 * inference is the expensive way to learn it.
 */
export function resolveRequiredVotes(
  eligibleCount: number,
  config: ConsensusConfig,
): number {
  const absolute = config.requiredVotes ?? 1;

  if (absolute < 1) {
    throw new Error(`requiredVotes must be at least 1, received ${absolute}.`);
  }

  const fraction = config.minQuorumPercentage ?? 0;

  if (fraction < 0 || fraction > 1) {
    throw new Error(
      `minQuorumPercentage must be between 0 and 1, received ${fraction}.`,
    );
  }

  // Unanimity is meaningless without full participation, so it implies it.
  const implied = config.quorum === 'unanimous' ? eligibleCount : 0;
  const required = Math.max(absolute, Math.ceil(eligibleCount * fraction), implied);

  if (required > eligibleCount) {
    throw new Error(
      `Quorum requires ${required} vote(s) but only ${eligibleCount} agent(s) are ` +
        'configured. No outcome could satisfy it.',
    );
  }

  return required;
}

function weightOf(agentName: string, config: ConsensusConfig): number {
  const weight = config.weights?.get(agentName) ?? 1;

  if (weight <= 0 || !Number.isFinite(weight)) {
    throw new Error(
      `Agent "${agentName}" has a non-positive voting weight (${weight}). A weight ` +
        'of zero silently removes the agent from the vote while still paying for it.',
    );
  }

  return weight;
}

function groupVotes(votes: Vote[], eligibleWeight: number): AgreementGroup[] {
  const groups = new Map<string, AgreementGroup>();

  for (const vote of votes) {
    const existing = groups.get(vote.serialized);
    if (existing) {
      existing.voters.push(vote.agentName);
      existing.totalWeight += vote.weight;
    } else {
      groups.set(vote.serialized, {
        output: vote.output,
        serialized: vote.serialized,
        voters: [vote.agentName],
        totalWeight: vote.weight,
        percentage: 0,
      });
    }
  }

  return Array.from(groups.values())
    .map((g) => ({ ...g, percentage: g.totalWeight / eligibleWeight }))
    .sort((a, b) => b.totalWeight - a.totalWeight);
}

interface Resolution {
  status: ConsensusStatus;
  winner: AgreementGroup | null;
}

function resolve(
  groups: AgreementGroup[],
  voteCount: number,
  eligibleCount: number,
  config: ConsensusConfig,
  eligibleWeight: number,
): Resolution {
  const top = groups[0];
  if (!top) return { status: 'fragmented', winner: null };

  // Unanimity requires the FULL electorate, not just one surviving group.
  const fullParticipation = voteCount === eligibleCount;
  if (fullParticipation && groups.length === 1) {
    return { status: 'unanimous', winner: top };
  }

  if (config.quorum === 'unanimous') {
    return { status: 'fragmented', winner: null };
  }

  const threshold =
    config.quorum === 'supermajority'
      ? top.totalWeight >= (eligibleWeight * 2) / 3
      : top.totalWeight > eligibleWeight / 2;

  if (threshold) {
    return { status: 'majority', winner: top };
  }

  // Tie-breaking only applies to an actual tie. Applying it whenever the leader
  // falls short would let a minority group win by naming the right agent.
  if (config.quorum === 'weighted' && config.tieBreaker) {
    const second = groups[1];
    const tied = second !== undefined && second.totalWeight === top.totalWeight;

    if (tied) {
      const decided = groups.find(
        (g) => g.totalWeight === top.totalWeight && g.voters.includes(config.tieBreaker!),
      );
      if (decided) return { status: 'majority', winner: decided };
    }
  }

  return { status: 'fragmented', winner: null };
}

/**
 * Serialize output for comparison.
 * Handles objects (sort keys), arrays, and primitives.
 */
function serializeForComparison(output: unknown): string {
  if (output === null || output === undefined) return 'null';
  if (typeof output === 'string') return output.trim().toLowerCase();
  if (typeof output === 'number' || typeof output === 'boolean') {
    return String(output);
  }
  return JSON.stringify(sortDeep(output));
}

function sortDeep(obj: unknown): unknown {
  if (Array.isArray(obj)) {
    return obj.map(sortDeep);
  }
  if (obj !== null && typeof obj === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj as Record<string, unknown>).sort()) {
      sorted[key] = sortDeep((obj as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return obj;
}
