import { AgentStateSchema, type AgentState } from './contracts.js'
import { sha256 } from './hash.js'

export interface StateTree { readonly [path: string]: string }

function parseJson(tree: StateTree, path: string, fallback: unknown): unknown {
  const raw = tree[path]
  return raw === undefined ? fallback : JSON.parse(raw) as unknown
}

export function materialize(tree: StateTree, now = new Date()): { state: AgentState; stateHash: string } {
  const memories = Object.entries(tree)
    .filter(([path]) => path.startsWith('.agent/memory/') && path.endsWith('.json'))
    .map(([, raw]) => JSON.parse(raw) as unknown)
    .filter((raw) => {
      if (!raw || typeof raw !== 'object') return true
      const expiresAt = (raw as { expiresAt?: unknown }).expiresAt
      return typeof expiresAt !== 'string' || new Date(expiresAt) > now
    })
  const state = AgentStateSchema.parse({
    version: 1,
    identity: parseJson(tree, '.agent/identity.json', {}),
    policies: parseJson(tree, '.agent/policies.json', {}),
    memories,
    skills: parseJson(tree, '.agent/skills.json', {}),
    tools: parseJson(tree, '.agent/tools.json', {}),
  })
  return { state, stateHash: sha256(state) }
}
