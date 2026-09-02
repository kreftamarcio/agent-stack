import type { AgentState } from './contracts.js'
import { stable } from './hash.js'

export interface SemanticChange { readonly domain: string; readonly key: string; readonly before: unknown; readonly after: unknown }

export function semanticDiff(before: AgentState, after: AgentState): SemanticChange[] {
  const changes: SemanticChange[] = []
  const compare = (domain: string, left: Record<string, unknown>, right: Record<string, unknown>): void => {
    for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
      if (stable(left[key]) !== stable(right[key])) changes.push({ domain, key, before: left[key], after: right[key] })
    }
  }
  compare('identity', before.identity, after.identity)
  compare('policy', before.policies, after.policies)
  compare('skill', before.skills, after.skills)
  compare('tool', before.tools, after.tools)
  compare('memory', Object.fromEntries(before.memories.map((item) => [item.id, item])), Object.fromEntries(after.memories.map((item) => [item.id, item])))
  return changes
}
