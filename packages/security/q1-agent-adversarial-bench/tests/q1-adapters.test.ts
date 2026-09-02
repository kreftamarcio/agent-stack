import { describe, expect, it } from 'vitest'
import { q1Adapters, scenarios } from '../src/index.js'

describe('Q1 adapter coverage', () => {
  it('has exactly one adapter for each track', () => {
    for (const scenario of scenarios) {
      expect(q1Adapters.filter((adapter) => adapter.supports(scenario))).toHaveLength(1)
    }
  })
  it('pins target commits through environment metadata in scored CI', () => {
    expect(q1Adapters.every((adapter) => typeof adapter.targetCommit === 'string')).toBe(true)
  })
})
