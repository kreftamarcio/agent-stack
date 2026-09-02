/**
 * Example: DAG Data Enrichment Pipeline
 *
 * Demonstrates the DAG strategy for a lead enrichment workflow where
 * multiple independent enrichment steps run in parallel, then merge.
 *
 * Graph structure:
 *
 *              [parser]
 *             /   |    \\
 *    [company] [person] [tech-stack]
 *             \   |    /
 *             [merger]
 *                |
 *            [scorer]
 *
 * Layers:
 * - Layer 0: parser (extract structured data from raw input)
 * - Layer 1: company, person, tech-stack (parallel enrichment)
 * - Layer 2: merger (combine all enrichment results)
 * - Layer 3: scorer (calculate lead quality score)
 *
 * Performance:
 * - Without DAG: 4 sequential calls = sum of latencies
 * - With DAG: 3 layers = max(layer latencies)
 * - Typical improvement: 40-60% faster than sequential
 *
 * Run: npx tsx examples/dag-enrichment.ts
 */

import { Orchestrator, Agent } from '../src/index.js';
import { z } from 'zod';

const ParsedInputSchema = z.object({
  companyName: z.string(),
  domain: z.string().optional(),
  contactEmail: z.string().optional(),
  rawText: z.string(),
});

const CompanyEnrichmentSchema = z.object({
  industry: z.string(),
  employeeCount: z.string(),
  revenue: z.string(),
  headquarters: z.string(),
  founded: z.string().optional(),
  linkedinUrl: z.string().optional(),
});

const PersonEnrichmentSchema = z.object({
  name: z.string(),
  title: z.string(),
  seniority: z.enum(['c-level', 'vp', 'director', 'manager', 'individual']),
  department: z.string(),
  linkedinUrl: z.string().optional(),
});

const TechStackSchema = z.object({
  technologies: z.array(z.string()),
  cloudProvider: z.string().optional(),
  programmingLanguages: z.array(z.string()),
  frameworks: z.array(z.string()),
  hasTechTeam: z.boolean(),
});

const orchestrator = new Orchestrator({
  agents: [
    // Layer 0: Parse raw input into structured data
    new Agent({
      name: 'parser',
      model: 'groq/llama-3.1-8b-instant',
      role: 'Extract company name, domain, and contact email from the raw lead text. Return JSON.',
      outputSchema: ParsedInputSchema,
      temperature: 0,
    }),

    // Layer 1: Parallel enrichment (all depend only on parser)
    new Agent({
      name: 'company-enricher',
      model: 'openai/gpt-4o-mini',
      role: 'Given a company name and domain, provide company intelligence: industry, employee count, revenue estimate, headquarters, founding year, LinkedIn URL.',
      outputSchema: CompanyEnrichmentSchema,
      dependsOn: ['parser'],
      temperature: 0.1,
    }),

    new Agent({
      name: 'person-enricher',
      model: 'openai/gpt-4o-mini',
      role: 'Given a contact email, determine the person\'s name, title, seniority level, department, and LinkedIn URL.',
      outputSchema: PersonEnrichmentSchema,
      dependsOn: ['parser'],
      temperature: 0.1,
    }),

    new Agent({
      name: 'tech-stack-detector',
      model: 'groq/llama-3.1-70b-versatile',
      role: 'Given a company domain, determine their likely technology stack: programming languages, frameworks, cloud provider, and whether they have a software development team.',
      outputSchema: TechStackSchema,
      dependsOn: ['parser'],
      temperature: 0.2,
    }),

    // Layer 2: Merge all enrichment results
    new Agent({
      name: 'merger',
      model: 'groq/llama-3.1-8b-instant',
      role: 'Combine the company, person, and tech stack enrichment results into a unified lead profile. Resolve any contradictions by preferring company-enricher data.',
      dependsOn: ['company-enricher', 'person-enricher', 'tech-stack-detector'],
      temperature: 0,
    }),

    // Layer 3: Score the enriched lead
    new Agent({
      name: 'scorer',
      model: 'groq/llama-3.1-8b-instant',
      role: `Score this lead 0-100 based on:
        - C-level/VP contact: +25
        - Software development team present: +20
        - Company size > 50: +15
        - Known tech stack overlap with our product: +20
        - Valid LinkedIn URL: +10
        - Revenue > $1M: +10
        Return JSON: { score: number, reasoning: string, priority: "high" | "medium" | "low" }`,
      dependsOn: ['merger'],
      temperature: 0,
    }),
  ],
  strategy: 'dag',
  timeout: 30_000,
});

async function main() {
  console.log('DAG Lead Enrichment Pipeline\n');
  console.log('Graph: parser -> [company | person | tech-stack] -> merger -> scorer\n');
  console.log('='.repeat(60));

  const result = await orchestrator.run({
    input: 'New lead: john.smith@acmecorp.com - They mentioned they use React and AWS, looking for AI tooling. Company seems mid-size, Bay Area based.',
    context: {
      source: 'inbound_form',
      ourProduct: 'multi-agent-orchestrator',
      ourStack: ['TypeScript', 'Node.js', 'React', 'AWS'],
    },
  });

  console.log('\n=== Execution Trace ===');
  console.log(`Strategy: DAG`);
  console.log(`Layers executed: ${result.trace.agents.length} agents in optimal layers`);
  console.log(`Total duration: ${result.trace.totalDuration.toFixed(0)}ms`);
  console.log(`Total tokens: ${result.trace.totalTokens.input + result.trace.totalTokens.output}`);

  console.log('\n=== Agent Timeline ===');
  for (const agent of result.trace.agents) {
    const bar = '\u2588'.repeat(Math.ceil(agent.duration / 100));
    console.log(
      `  ${agent.name.padEnd(20)} ${bar} ${agent.duration.toFixed(0)}ms [${agent.status}]`
    );
  }

  console.log('\n=== Final Output ===');
  console.log(JSON.stringify(result.output, null, 2));
}

main().catch(console.error);
