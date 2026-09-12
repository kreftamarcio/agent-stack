/**
 * Example: Basic Sequential Chain
 *
 * This demonstrates a typical production pattern:
 * 1. Classifier agent determines user intent
 * 2. Executor agent performs the action
 * 3. Validator agent verifies the result
 *
 * Run: npx tsx examples/basic-chain.ts
 */

import { Orchestrator, Agent, CircuitBreaker } from '../src/index.js';
import { z } from 'zod';

// Define output schemas for type safety between agents
const ClassificationSchema = z.object({
  intent: z.enum(['booking', 'cancellation', 'inquiry', 'complaint']),
  confidence: z.number().min(0).max(1),
  entities: z.object({
    date: z.string().optional(),
    time: z.string().optional(),
    partySize: z.number().optional(),
    name: z.string().optional(),
  }),
});

const ActionSchema = z.object({
  success: z.boolean(),
  action_taken: z.string(),
  details: z.record(z.unknown()),
  follow_up_required: z.boolean(),
});

const ValidationSchema = z.object({
  valid: z.boolean(),
  issues: z.array(z.string()),
  corrective_action: z.string().optional(),
});

// Create the orchestrator
const orchestrator = new Orchestrator({
  agents: [
    // Agent 1: Fast classification with Groq (low latency)
    new Agent({
      name: 'classifier',
      model: 'groq/llama-3.1-70b',
      role: 'Classify the user message intent and extract relevant entities. Return JSON matching the schema exactly.',
      outputSchema: ClassificationSchema,
      temperature: 0,
      maxTokens: 256,
      circuitBreaker: new CircuitBreaker({
        threshold: 3,
        resetTimeout: 30_000,
        onTrip: (state) => console.warn(`[classifier] Circuit: ${state}`),
      }),
    }),

    // Agent 2: Complex reasoning with GPT-4o
    new Agent({
      name: 'executor',
      model: 'openai/gpt-4o',
      role: 'Based on the classification, execute the appropriate business action. Check availability, make reservations, or route to support.',
      outputSchema: ActionSchema,
      dependsOn: ['classifier'],
      retryPolicy: { maxAttempts: 2, backoff: 'exponential' },
      circuitBreaker: new CircuitBreaker({
        threshold: 2,
        resetTimeout: 60_000,
      }),
    }),

    // Agent 3: Fast validation with smaller model
    new Agent({
      name: 'validator',
      model: 'groq/llama-3.1-8b',
      role: 'Validate the executor action against business rules. Check for logical consistency, policy compliance, and completeness.',
      outputSchema: ValidationSchema,
      dependsOn: ['executor'],
      onFailure: 'escalate',
    }),
  ],
  strategy: 'sequential',
  maxRetries: 3,
  timeout: 45_000,
});

// Execute
async function main() {
  console.log('Starting orchestration...\n');

  const result = await orchestrator.run({
    input: 'I want to book a table for 4 people this Saturday at 7pm under the name Brantley',
    context: {
      restaurantId: 'rest_001',
      currentCapacity: 45,
      maxCapacity: 60,
    },
  });

  console.log('\n=== Result ===');
  console.log(JSON.stringify(result.output, null, 2));

  console.log('\n=== Trace ===');
  console.log(`Total duration: ${result.trace.totalDuration.toFixed(0)}ms`);
  console.log(`Total tokens: ${result.trace.totalTokens.input + result.trace.totalTokens.output}`);
  console.log(`Success: ${result.trace.success}`);

  for (const agent of result.trace.agents) {
    const icon = agent.status === 'success' ? '\u2713' : '\u2717';
    console.log(
      `  ${icon} ${agent.name}: ${agent.duration.toFixed(0)}ms | ` +
      `tokens: ${agent.tokens.input + agent.tokens.output} | ` +
      `retries: ${agent.retries}`
    );
  }
}

main().catch(console.error);
