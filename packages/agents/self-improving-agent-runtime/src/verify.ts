import type { Evidence, Proposal, Verification } from './contracts.js'
import { sha256 } from './hash.js'

export interface VerificationPolicy { readonly minimumImprovement: number; readonly allowHighRisk: boolean }
export const DEFAULT_VERIFICATION_POLICY: VerificationPolicy = { minimumImprovement: 0.01, allowHighRisk: false }

export function verifyProposal(input: {
  proposal: Proposal; evidence: Evidence; verifierId: string; policy?: VerificationPolicy;
}): Verification {
  const policy = input.policy ?? DEFAULT_VERIFICATION_POLICY
  const reasons: string[] = []
  if (input.verifierId === input.proposal.proposerId) reasons.push('self-verification-forbidden')
  if (input.evidence.proposalId !== input.proposal.id) reasons.push('evidence-proposal-mismatch')
  if (!input.evidence.reproducible) reasons.push('evidence-not-reproducible')
  if (input.evidence.invariantFailures.length > 0) reasons.push(...input.evidence.invariantFailures.map((failure) => `invariant:${failure}`))
  if (input.proposal.risk === 'high' && !policy.allowHighRisk) reasons.push('high-risk-requires-escalation')
  const improvement = input.evidence.candidateScore - input.evidence.baselineScore
  if (improvement < policy.minimumImprovement) reasons.push(`insufficient-improvement:${improvement}`)
  const verdict = reasons.includes('high-risk-requires-escalation') ? 'inconclusive' : reasons.length === 0 ? 'pass' : 'fail'
  return { proposalId: input.proposal.id, verifierId: input.verifierId, verdict, evidenceHash: sha256(input.evidence), reasons }
}
