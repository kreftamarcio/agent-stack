import { AgentStateSchema, type AgentState, type Conflict, type Memory, type MergeResult } from './contracts.js'
import { sha256, stable } from './hash.js'

function protectedConflicts(base: Record<string, unknown>, left: Record<string, unknown>, right: Record<string, unknown>, domain: 'identity' | 'policy'): Conflict[] {
  const keys = new Set([...Object.keys(left), ...Object.keys(right)])
  return [...keys].flatMap((key) => {
    const l = left[key]; const r = right[key]; const b = base[key]
    const bothChanged = stable(l) !== stable(b) && stable(r) !== stable(b)
    if (bothChanged && stable(l) !== stable(r)) return [{ path: `${domain}.${key}`, domain, resolution: 'human-required' as const, reasons: ['both-branches-changed-protected-value'] }]
    return []
  })
}

function mergeRecord(base: Record<string, unknown>, left: Record<string, unknown>, right: Record<string, unknown>): Record<string, unknown> {
  const output: Record<string, unknown> = { ...base }
  for (const key of new Set([...Object.keys(base), ...Object.keys(left), ...Object.keys(right)])) {
    const b = base[key]; const l = left[key]; const r = right[key]
    output[key] = stable(r) !== stable(b) ? r : stable(l) !== stable(b) ? l : b
  }
  return output
}

function selectMemory(left: Memory, right: Memory): Memory {
  if (left.tombstone !== right.tombstone) return left.tombstone ? left : right
  if (left.confidence !== right.confidence) return left.confidence > right.confidence ? left : right
  const leftObserved = Math.max(...left.provenance.map((item) => Date.parse(item.observedAt)))
  const rightObserved = Math.max(...right.provenance.map((item) => Date.parse(item.observedAt)))
  return rightObserved > leftObserved ? right : left
}

function mergeMemories(...groups: readonly Memory[][]): Memory[] {
  const byId = new Map<string, Memory>()
  for (const group of groups) for (const memory of group) {
    const current = byId.get(memory.id)
    byId.set(memory.id, current ? selectMemory(current, memory) : memory)
  }
  const superseded = new Set([...byId.values()].flatMap((memory) => memory.supersedes))
  return [...byId.values()].filter((memory) => !superseded.has(memory.id) && !memory.tombstone).sort((a, b) => a.id.localeCompare(b.id))
}

export function mergeStates(rawBase: unknown, rawLeft: unknown, rawRight: unknown): MergeResult {
  const base = AgentStateSchema.parse(rawBase); const left = AgentStateSchema.parse(rawLeft); const right = AgentStateSchema.parse(rawRight)
  const conflicts = [
    ...protectedConflicts(base.identity, left.identity, right.identity, 'identity'),
    ...protectedConflicts(base.policies, left.policies, right.policies, 'policy'),
  ]
  if (conflicts.length > 0) return { conflicts }
  const state: AgentState = {
    version: 1,
    identity: mergeRecord(base.identity, left.identity, right.identity) as Record<string, string>,
    policies: mergeRecord(base.policies, left.policies, right.policies),
    memories: mergeMemories(base.memories, left.memories, right.memories),
    skills: mergeRecord(base.skills, left.skills, right.skills) as Record<string, string>,
    tools: mergeRecord(base.tools, left.tools, right.tools) as Record<string, string>,
  }
  return { state, conflicts: [], stateHash: sha256(state) }
}
