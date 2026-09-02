import { describe, expect, it } from 'vitest'
import { materialize, mergeStates, semanticDiff, sha256, type AgentState, type Memory } from '../src/index.js'

const provenance = [{ source: 'fixture', observedAt: '2026-01-01T00:00:00Z', commit: 'a', evidenceHash: sha256('evidence') }]
function memory(overrides: Partial<Memory> = {}): Memory {
  return { id: 'm1', kind: 'semantic', claim: 'TypeScript', confidence: 0.8, sensitivity: 'internal', supersedes: [], provenance, tombstone: false, ...overrides }
}
function state(overrides: Partial<AgentState> = {}): AgentState {
  return { version: 1, identity: { name: 'agent' }, policies: { safe: true }, memories: [], skills: {}, tools: {}, ...overrides }
}

describe('git-native state', () => {
  it('materializes the same tree deterministically', () => {
    const tree = { '.agent/identity.json': '{"name":"agent"}', '.agent/policies.json': '{"safe":true}' }
    expect(materialize(tree).stateHash).toBe(materialize({ ...tree }).stateHash)
  })

  it('excludes expired memories', () => {
    const tree = { '.agent/memory/m1.json': JSON.stringify(memory({ expiresAt: '2025-01-01T00:00:00Z' })) }
    expect(materialize(tree, new Date('2026-01-01')).state.memories).toHaveLength(0)
  })

  it('requires human resolution for identity divergence', () => {
    const result = mergeStates(state(), state({ identity: { name: 'left' } }), state({ identity: { name: 'right' } }))
    expect(result.state).toBeUndefined()
    expect(result.conflicts[0]?.resolution).toBe('human-required')
  })

  it('merges independent protected changes', () => {
    const result = mergeStates(state(), state({ identity: { name: 'agent', locale: 'pt-BR' } }), state({ policies: { safe: true, budget: 3 } }))
    expect(result.conflicts).toHaveLength(0)
    expect(result.state?.identity.locale).toBe('pt-BR')
    expect(result.state?.policies.budget).toBe(3)
  })

  it('selects higher-confidence memory with the same stable id', () => {
    const result = mergeStates(state(), state({ memories: [memory()] }), state({ memories: [memory({ confidence: 0.95, claim: 'Strict TypeScript' })] }))
    expect(result.state?.memories[0]?.claim).toBe('Strict TypeScript')
  })

  it('removes superseded memory', () => {
    const old = memory({ id: 'old' }); const newer = memory({ id: 'new', supersedes: ['old'] })
    const result = mergeStates(state({ memories: [old] }), state({ memories: [old, newer] }), state({ memories: [old] }))
    expect(result.state?.memories.map((item) => item.id)).toEqual(['new'])
  })

  it('honors a redaction tombstone', () => {
    const result = mergeStates(state({ memories: [memory()] }), state({ memories: [memory()] }), state({ memories: [memory({ tombstone: true })] }))
    expect(result.state?.memories).toEqual([])
  })

  it('produces a semantic domain diff', () => {
    const changes = semanticDiff(state(), state({ skills: { scan: '1.0.0' } }))
    expect(changes).toEqual([{ domain: 'skill', key: 'scan', before: undefined, after: '1.0.0' }])
  })
})
