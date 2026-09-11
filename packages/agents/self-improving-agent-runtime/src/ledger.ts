import type { LedgerEntry } from './contracts.js'
export class EvolutionLedger {
  readonly #entries: LedgerEntry[] = []
  append(entry: Omit<LedgerEntry, 'sequence' | 'timestamp'>): LedgerEntry {
    const stored: LedgerEntry = { ...entry, sequence: this.#entries.length, timestamp: new Date().toISOString() }
    this.#entries.push(stored)
    return structuredClone(stored)
  }
  entries(): readonly LedgerEntry[] { return structuredClone(this.#entries) }
}
