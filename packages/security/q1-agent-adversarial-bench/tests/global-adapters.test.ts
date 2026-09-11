import { describe, expect, it } from 'vitest'
import { globalAdapters, scenarios } from '../src/index.js'

describe('global adapter integrity', () => {
  it('registers five distinct external adapters', () => {
    expect(globalAdapters).toHaveLength(5)
    expect(new Set(globalAdapters.map((adapter) => adapter.id)).size).toBe(5)
  })
  it('does not claim support when required runtimes are absent', () => {
    const original = { ...process.env }
    delete process.env.SKILLSPECTOR_BIN; delete process.env.MCP_TRACE_CLI; delete process.env.GITAGENT_BIN
    delete process.env.PRIME_AGENT_BIN; delete process.env.DEEPVERIFIER_COMMAND
    expect(globalAdapters.flatMap((adapter) => scenarios.filter((scenario) => adapter.supports(scenario)))).toHaveLength(0)
    process.env = original
  })
  it('pins every external target to a commit identifier', () => {
    expect(globalAdapters.every((adapter) => /^[a-f0-9]{40}$/.test(adapter.targetCommit))).toBe(true)
  })
})
