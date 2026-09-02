import { randomUUID } from 'node:crypto'
import type { StateSnapshot } from './contracts.js'
import { sha256 } from './hash.js'

export class InMemoryStateStore {
  readonly #snapshots = new Map<string, StateSnapshot>()
  #activeRef: string

  constructor(initialState: Record<string, unknown>) {
    const snapshot = this.create(initialState)
    this.#activeRef = snapshot.ref
  }

  create(state: Record<string, unknown>, parentRef?: string): StateSnapshot {
    const snapshot: StateSnapshot = { ref: randomUUID(), state: structuredClone(state), stateHash: sha256(state), ...(parentRef ? { parentRef } : {}) }
    this.#snapshots.set(snapshot.ref, snapshot)
    return snapshot
  }
  active(): StateSnapshot { return this.get(this.#activeRef) }
  get(ref: string): StateSnapshot {
    const value = this.#snapshots.get(ref)
    if (!value) throw new Error(`Unknown state ref: ${ref}`)
    return structuredClone(value)
  }
  activate(ref: string): StateSnapshot { const snapshot = this.get(ref); this.#activeRef = ref; return snapshot }
}
