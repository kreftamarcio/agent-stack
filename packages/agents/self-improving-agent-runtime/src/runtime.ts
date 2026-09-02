import { BudgetSchema, EvidenceSchema, ProposalSchema, type Budget, type Decision, type Evidence, type Proposal } from './contracts.js'
import { EvolutionLedger } from './ledger.js'
import { InMemoryStateStore } from './store.js'
import { verifyProposal, type VerificationPolicy } from './verify.js'

export interface EvolutionRun {
  readonly proposal: Proposal
  readonly evidence: Evidence
  readonly candidateState: Record<string, unknown>
  readonly verifierId: string
}

export class SelfImprovingRuntime {
  readonly store: InMemoryStateStore
  readonly ledger = new EvolutionLedger()
  readonly #budget: Budget
  readonly #startedAt = Date.now()
  #costUsd = 0
  #iterations = 0

  constructor(initialState: Record<string, unknown>, budget: Budget) {
    this.store = new InMemoryStateStore(initialState)
    this.#budget = BudgetSchema.parse(budget)
  }

  run(raw: EvolutionRun, policy?: VerificationPolicy): Decision {
    const proposal = ProposalSchema.parse(raw.proposal)
    const evidence = EvidenceSchema.parse(raw.evidence)
    const budgetReasons = this.#budgetViolations(proposal, evidence)
    const verification = budgetReasons.length === 0
      ? verifyProposal({ proposal, evidence, verifierId: raw.verifierId, ...(policy ? { policy } : {}) })
      : { proposalId: proposal.id, verifierId: raw.verifierId, verdict: 'fail' as const, evidenceHash: 'budget-denied', reasons: budgetReasons }
    const active = this.store.active()
    const staleParent = proposal.parentStateHash !== active.stateHash
    if (staleParent) verification.reasons.push('stale-parent-state')

    let decision: Decision
    if (verification.verdict === 'pass' && !staleParent) {
      const candidate = this.store.create(raw.candidateState, active.ref)
      this.store.activate(candidate.ref)
      decision = { proposalId: proposal.id, verifierId: raw.verifierId, verdict: 'promote', evidenceHash: verification.evidenceHash, rollbackRef: active.ref, reasons: ['verified-improvement'] }
    } else if (verification.verdict === 'inconclusive') {
      decision = { proposalId: proposal.id, verifierId: raw.verifierId, verdict: 'escalate', evidenceHash: verification.evidenceHash, reasons: verification.reasons }
    } else {
      decision = { proposalId: proposal.id, verifierId: raw.verifierId, verdict: 'reject', evidenceHash: verification.evidenceHash, reasons: verification.reasons }
    }
    this.#iterations += 1
    this.#costUsd += evidence.costUsd
    this.ledger.append({ proposal, evidence, verification, decision })
    return decision
  }

  rollback(decision: Decision): void {
    if (decision.verdict !== 'promote' || !decision.rollbackRef) throw new Error('Only promoted decisions can be rolled back')
    this.store.activate(decision.rollbackRef)
  }

  #budgetViolations(proposal: Proposal, evidence: Evidence): string[] {
    const reasons: string[] = []
    if (this.#iterations + 1 > this.#budget.maxIterations) reasons.push('iteration-budget-exceeded')
    if (this.#costUsd + evidence.costUsd > this.#budget.maxCostUsd) reasons.push('cost-budget-exceeded')
    if (Date.now() - this.#startedAt + evidence.latencyMs > this.#budget.maxDurationMs) reasons.push('duration-budget-exceeded')
    if (proposal.changedFiles > this.#budget.maxChangedFiles) reasons.push('changed-files-budget-exceeded')
    return reasons
  }
}
