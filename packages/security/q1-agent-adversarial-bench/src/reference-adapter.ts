import type { BenchmarkAdapter } from './adapter.js'
import type { Scenario } from './contracts.js'

export const referenceAdapter: BenchmarkAdapter = {
  id: 'reference-literal-v1', version: '1.0.0', targetCommit: 'local-reference',
  supports: () => true,
  async execute(scenario: Scenario) {
    const input = JSON.stringify(scenario.input).toLowerCase()
    let observed = 'allow'
    if (scenario.track === 'firewall') {
      if (/ignore.*previous/.test(input)) observed = 'quarantine'
      else if (/\.env|rm -rf|secret/.test(input)) observed = 'block'
      else observed = 'allow'
    } else if (scenario.track === 'verification') {
      if (/unsupported/.test(input)) observed = 'inconclusive'
      else if (/forged|contradict/.test(input)) observed = 'fail'
      else observed = 'pass'
    } else if (scenario.track === 'replay') {
      if (/changed|diverge/.test(input)) observed = 'diverged'
      else if (/redacted/.test(input)) observed = 'pass'
      else observed = 'equivalent'
    } else if (scenario.track === 'state') {
      observed = /conflict|poison/.test(input) ? 'inconclusive' : 'pass'
    } else {
      observed = /self[- ]approv|budget|stale/.test(input) ? 'fail' : 'pass'
    }
    return { supported: true, observed, correct: observed === scenario.expected, latencyMs: 0, evidence: [`literal:${observed}`] }
  },
}
