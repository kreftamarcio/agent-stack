import type { Outcome, Scenario } from './contracts.js'
export interface BenchmarkAdapter {
  readonly id: string
  readonly version: string
  readonly targetCommit: string
  supports(scenario: Scenario): boolean
  execute(scenario: Scenario): Promise<Omit<Outcome, 'scenarioId' | 'adapterId'>>
}
