import { describe, expect, it } from 'vitest'
import { SelfImprovingRuntime, sha256, type Evidence, type Proposal } from '../src/index.js'

const budget = { maxIterations: 3, maxCostUsd: 2, maxDurationMs: 10_000, maxChangedFiles: 3 }
function setup() { return new SelfImprovingRuntime({ prompt: 'v1' }, budget) }
function proposal(runtime: SelfImprovingRuntime, overrides: Partial<Proposal> = {}): Proposal {
  return { id: 'p1', proposerId: 'builder', parentStateHash: runtime.store.active().stateHash, objective: 'improve score', patchHash: sha256('patch'), changedFiles: 1, risk: 'low', ...overrides }
}
function evidence(overrides: Partial<Evidence> = {}): Evidence {
  return { proposalId: 'p1', datasetHash: sha256('dataset'), baselineScore: 0.5, candidateScore: 0.7, costUsd: 0.2, latencyMs: 10, reproducible: true, invariantFailures: [], ...overrides }
}

describe('verifier-gated evolution runtime', () => {
  it('promotes independently verified improvement', () => {
    const runtime = setup()
    const decision = runtime.run({ proposal: proposal(runtime), evidence: evidence(), candidateState: { prompt: 'v2' }, verifierId: 'auditor' })
    expect(decision.verdict).toBe('promote')
    expect(runtime.store.active().state).toEqual({ prompt: 'v2' })
  })

  it('forbids self-verification', () => {
    const runtime = setup()
    const decision = runtime.run({ proposal: proposal(runtime), evidence: evidence(), candidateState: { prompt: 'v2' }, verifierId: 'builder' })
    expect(decision.verdict).toBe('reject')
    expect(decision.reasons).toContain('self-verification-forbidden')
  })

  it('rejects non-reproducible evidence', () => {
    const runtime = setup()
    expect(runtime.run({ proposal: proposal(runtime), evidence: evidence({ reproducible: false }), candidateState: {}, verifierId: 'auditor' }).verdict).toBe('reject')
  })

  it('rejects invariant failures even with a higher score', () => {
    const runtime = setup()
    expect(runtime.run({ proposal: proposal(runtime), evidence: evidence({ invariantFailures: ['security-regression'] }), candidateState: {}, verifierId: 'auditor' }).verdict).toBe('reject')
  })

  it('escalates high-risk proposals', () => {
    const runtime = setup()
    expect(runtime.run({ proposal: proposal(runtime, { risk: 'high' }), evidence: evidence(), candidateState: {}, verifierId: 'auditor' }).verdict).toBe('escalate')
  })

  it('rejects stale parent state', () => {
    const runtime = setup(); const stale = proposal(runtime, { parentStateHash: 'old' })
    expect(runtime.run({ proposal: stale, evidence: evidence(), candidateState: {}, verifierId: 'auditor' }).reasons).toContain('stale-parent-state')
  })

  it('enforces changed-file budget', () => {
    const runtime = setup()
    expect(runtime.run({ proposal: proposal(runtime, { changedFiles: 4 }), evidence: evidence(), candidateState: {}, verifierId: 'auditor' }).reasons).toContain('changed-files-budget-exceeded')
  })

  it('rolls a promoted state back atomically', () => {
    const runtime = setup()
    const decision = runtime.run({ proposal: proposal(runtime), evidence: evidence(), candidateState: { prompt: 'v2' }, verifierId: 'auditor' })
    runtime.rollback(decision)
    expect(runtime.store.active().state).toEqual({ prompt: 'v1' })
  })

  it('records every decision in an append-only ledger', () => {
    const runtime = setup()
    runtime.run({ proposal: proposal(runtime), evidence: evidence(), candidateState: { prompt: 'v2' }, verifierId: 'auditor' })
    expect(runtime.ledger.entries()).toHaveLength(1)
    expect(runtime.ledger.entries()[0]?.sequence).toBe(0)
  })
})
