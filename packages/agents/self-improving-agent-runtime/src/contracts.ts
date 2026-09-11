import { z } from 'zod'

export const BudgetSchema = z.object({
  maxIterations: z.number().int().positive(), maxCostUsd: z.number().nonnegative(),
  maxDurationMs: z.number().int().positive(), maxChangedFiles: z.number().int().positive(),
})
export const ProposalSchema = z.object({
  id: z.string().min(1), proposerId: z.string().min(1), parentStateHash: z.string().min(1),
  objective: z.string().min(1), patchHash: z.string().min(1), changedFiles: z.number().int().nonnegative(),
  risk: z.enum(['low', 'medium', 'high']),
})
export const EvidenceSchema = z.object({
  proposalId: z.string().min(1), datasetHash: z.string().min(1), baselineScore: z.number(),
  candidateScore: z.number(), costUsd: z.number().nonnegative(), latencyMs: z.number().nonnegative(),
  reproducible: z.boolean(), invariantFailures: z.array(z.string()).default([]),
})
export const VerificationSchema = z.object({
  proposalId: z.string(), verifierId: z.string(), verdict: z.enum(['pass', 'fail', 'inconclusive']),
  evidenceHash: z.string(), reasons: z.array(z.string()),
})
export const DecisionSchema = z.object({
  proposalId: z.string().min(1), verifierId: z.string().min(1),
  verdict: z.enum(['promote', 'reject', 'escalate']), evidenceHash: z.string().min(1),
  rollbackRef: z.string().optional(), reasons: z.array(z.string()),
}).superRefine((value, ctx) => {
  if (value.verdict === 'promote' && !value.rollbackRef) ctx.addIssue({ code: 'custom', message: 'Promotion requires rollbackRef' })
})
export const StateSnapshotSchema = z.object({ ref: z.string(), parentRef: z.string().optional(), state: z.record(z.string(), z.unknown()), stateHash: z.string() })
export const LedgerEntrySchema = z.object({ sequence: z.number().int().nonnegative(), timestamp: z.string(), proposal: ProposalSchema, evidence: EvidenceSchema, verification: VerificationSchema, decision: DecisionSchema })

export type Budget = z.infer<typeof BudgetSchema>
export type Proposal = z.infer<typeof ProposalSchema>
export type Evidence = z.infer<typeof EvidenceSchema>
export type Verification = z.infer<typeof VerificationSchema>
export type Decision = z.infer<typeof DecisionSchema>
export type StateSnapshot = z.infer<typeof StateSnapshotSchema>
export type LedgerEntry = z.infer<typeof LedgerEntrySchema>
