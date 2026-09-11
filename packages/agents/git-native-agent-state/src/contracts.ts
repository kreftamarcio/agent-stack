import { z } from 'zod'

export const ProvenanceSchema = z.object({
  source: z.string().min(1), observedAt: z.string().min(1), commit: z.string().min(1), evidenceHash: z.string().min(1),
})
export const MemorySchema = z.object({
  id: z.string().min(1), kind: z.enum(['episodic', 'semantic', 'procedural']), claim: z.string().min(1),
  confidence: z.number().min(0).max(1), sensitivity: z.enum(['public', 'internal', 'confidential']),
  expiresAt: z.string().optional(), supersedes: z.array(z.string()).default([]), provenance: z.array(ProvenanceSchema).min(1),
  tombstone: z.boolean().default(false),
})
export const AgentStateSchema = z.object({
  version: z.literal(1), identity: z.record(z.string(), z.string()), policies: z.record(z.string(), z.unknown()),
  memories: z.array(MemorySchema), skills: z.record(z.string(), z.string()), tools: z.record(z.string(), z.string()),
})
export const ChangeEnvelopeSchema = z.object({
  actor: z.string(), trigger: z.string(), parentState: z.string(), evidence: z.array(z.string()),
  affectedPaths: z.array(z.string()), intent: z.string(),
})
export const ConflictSchema = z.object({
  path: z.string(), domain: z.enum(['identity', 'policy', 'memory', 'skill', 'tool', 'plan']),
  resolution: z.enum(['auto', 'human-required', 'reject']), reasons: z.array(z.string()),
})
export const MergeResultSchema = z.object({
  state: AgentStateSchema.optional(), conflicts: z.array(ConflictSchema), stateHash: z.string().optional(),
})
export type Memory = z.infer<typeof MemorySchema>
export type AgentState = z.infer<typeof AgentStateSchema>
export type Conflict = z.infer<typeof ConflictSchema>
export type MergeResult = z.infer<typeof MergeResultSchema>
