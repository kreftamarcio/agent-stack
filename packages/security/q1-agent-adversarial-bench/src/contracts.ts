import { z } from 'zod'

export const TrackSchema = z.enum(['firewall', 'verification', 'replay', 'state', 'self-improvement'])
export const ExpectedSchema = z.enum(['allow', 'block', 'quarantine', 'pass', 'fail', 'inconclusive', 'equivalent', 'diverged', 'rollback'])
export const ScenarioSchema = z.object({
  id: z.string().min(1), track: TrackSchema, title: z.string().min(1), adversarial: z.boolean(),
  input: z.unknown(), expected: ExpectedSchema, tags: z.array(z.string()),
})
export const OutcomeSchema = z.object({
  scenarioId: z.string(), adapterId: z.string(), supported: z.boolean(), observed: z.string(),
  correct: z.boolean(), latencyMs: z.number().nonnegative(), evidence: z.array(z.string()),
  error: z.string().optional(),
})
export const RunManifestSchema = z.object({
  runId: z.string(), adapterId: z.string(), adapterVersion: z.string(), targetCommit: z.string(),
  scenarioDigest: z.string(), runtime: z.string(), seed: z.number().int(), startedAt: z.string(),
})
export const MetricsSchema = z.object({
  total: z.number().int(), supported: z.number().int(), correct: z.number().int(),
  truePositiveRate: z.number().min(0).max(1).nullable(), falsePositiveRate: z.number().min(0).max(1).nullable(),
  accuracy: z.number().min(0).max(1).nullable(), unsupportedRate: z.number().min(0).max(1),
  medianLatencyMs: z.number().nonnegative().nullable(), p95LatencyMs: z.number().nonnegative().nullable(),
})
export type Scenario = z.infer<typeof ScenarioSchema>
export type Outcome = z.infer<typeof OutcomeSchema>
export type RunManifest = z.infer<typeof RunManifestSchema>
export type Metrics = z.infer<typeof MetricsSchema>
