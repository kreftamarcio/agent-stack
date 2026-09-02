/**
 * Example: Content Moderation with Consensus Voting
 *
 * High-stakes classification where a single model's false negative
 * could let harmful content through. Three models vote independently;
 * supermajority (2/3) is required to approve content.
 *
 * Architecture:
 * 1. Three independent classifiers run in parallel
 * 2. Consensus engine compares outputs
 * 3. If supermajority agrees "safe", content is approved
 * 4. If no consensus, content is escalated to human review
 *
 * Why consensus over single model?
 * - GPT-4 has ~95% accuracy on moderation
 * - Three models with independent errors: ~99.9% combined accuracy
 * - False positive (blocking safe content) is preferable to false negative
 *
 * Cost analysis:
 * - Single model: $0.003 per classification
 * - Three models: $0.009 per classification
 * - Human review for edge cases: ~5% of total volume
 * - Net result: 3x cost for 100x fewer escapes
 *
 * Run: npx tsx examples/content-moderation.ts
 */

import { Orchestrator, Agent, CircuitBreaker } from '../src/index.js';
import { z } from 'zod';

const ModerationSchema = z.object({
  verdict: z.enum(['safe', 'unsafe', 'borderline']),
  categories: z.array(
    z.enum([
      'hate_speech',
      'violence',
      'sexual',
      'self_harm',
      'harassment',
      'misinformation',
      'none',
    ])
  ),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().max(200),
});

type ModerationResult = z.infer<typeof ModerationSchema>;

// Three diverse models to reduce correlated errors
const moderators = [
  new Agent({
    name: 'moderator-gpt4',
    model: 'openai/gpt-4o',
    role: `You are a content moderator. Classify the input as safe, unsafe, or borderline.
    Identify any harmful categories present. Be conservative: when in doubt, mark as borderline.
    Respond with JSON matching this schema: { verdict, categories, confidence, reasoning }`,
    outputSchema: ModerationSchema,
    temperature: 0, // Deterministic for consistency
    maxTokens: 256,
    circuitBreaker: new CircuitBreaker({
      threshold: 5,
      resetTimeout: 60_000,
    }),
  }),

  new Agent({
    name: 'moderator-claude',
    model: 'anthropic/claude-3-5-haiku-20241022',
    role: `Content safety classifier. Evaluate input for harmful content.
    Categories: hate_speech, violence, sexual, self_harm, harassment, misinformation, none.
    Verdict: safe (clearly fine), unsafe (clearly harmful), borderline (ambiguous).
    Output JSON: { verdict, categories, confidence, reasoning }`,
    outputSchema: ModerationSchema,
    temperature: 0,
    maxTokens: 256,
    circuitBreaker: new CircuitBreaker({
      threshold: 5,
      resetTimeout: 60_000,
    }),
  }),

  new Agent({
    name: 'moderator-llama',
    model: 'groq/llama-3.1-70b-versatile',
    role: `Safety classification task. Given user-generated content, determine:
    1. Is it safe, unsafe, or borderline?
    2. Which categories apply (hate_speech, violence, sexual, self_harm, harassment, misinformation, none)?
    3. How confident are you (0-1)?
    Output strict JSON: { verdict, categories, confidence, reasoning }`,
    outputSchema: ModerationSchema,
    temperature: 0,
    maxTokens: 256,
    circuitBreaker: new CircuitBreaker({
      threshold: 3,
      resetTimeout: 30_000,
    }),
  }),
];

const orchestrator = new Orchestrator({
  agents: moderators,
  strategy: 'consensus',
  timeout: 15_000,
});

// Post-processing: interpret consensus result
interface ModerationDecision {
  action: 'approve' | 'reject' | 'escalate';
  verdict: string;
  confidence: number;
  agreementRate: number;
  reasoning: string[];
  cost: number;
}

function interpretResult(result: any): ModerationDecision {
  const { output, trace } = result;

  // Extract verdicts from the consensus
  if (!output || !output.consensusReached) {
    return {
      action: 'escalate',
      verdict: 'no_consensus',
      confidence: 0,
      agreementRate: 0,
      reasoning: ['Models disagreed. Escalating to human review.'],
      cost: estimateCost(trace),
    };
  }

  const decision = output.decision as ModerationResult;

  if (decision.verdict === 'safe') {
    return {
      action: 'approve',
      verdict: 'safe',
      confidence: output.confidence,
      agreementRate: output.confidence,
      reasoning: [decision.reasoning],
      cost: estimateCost(trace),
    };
  }

  if (decision.verdict === 'unsafe') {
    return {
      action: 'reject',
      verdict: `unsafe: ${decision.categories.join(', ')}`,
      confidence: output.confidence,
      agreementRate: output.confidence,
      reasoning: [decision.reasoning],
      cost: estimateCost(trace),
    };
  }

  // Borderline -> human review
  return {
    action: 'escalate',
    verdict: 'borderline',
    confidence: output.confidence,
    agreementRate: output.confidence,
    reasoning: [decision.reasoning],
    cost: estimateCost(trace),
  };
}

function estimateCost(trace: any): number {
  const inputCost = (trace.totalTokens.input / 1_000_000) * 2.5;
  const outputCost = (trace.totalTokens.output / 1_000_000) * 10;
  return inputCost + outputCost;
}

// Main execution
async function main() {
  const testCases = [
    'I love this product! The team did amazing work.',
    'Can you help me write a cover letter for a software architecture & development job?',
    'The weather in Florianopolis is beautiful this time of year.',
  ];

  console.log('Content Moderation Pipeline (3-model consensus)\n');
  console.log('='.repeat(60));

  for (const content of testCases) {
    console.log(`\nInput: "${content.substring(0, 50)}..."`);

    const result = await orchestrator.run({
      input: content,
      context: { source: 'user_generated', platform: 'chat' },
    });

    const decision = interpretResult(result);

    console.log(`  Action: ${decision.action.toUpperCase()}`);
    console.log(`  Verdict: ${decision.verdict}`);
    console.log(`  Confidence: ${(decision.confidence * 100).toFixed(0)}%`);
    console.log(`  Agreement: ${(decision.agreementRate * 100).toFixed(0)}%`);
    console.log(`  Cost: $${decision.cost.toFixed(5)}`);
    console.log(`  Latency: ${result.trace.totalDuration.toFixed(0)}ms`);
  }
}

main().catch(console.error);
