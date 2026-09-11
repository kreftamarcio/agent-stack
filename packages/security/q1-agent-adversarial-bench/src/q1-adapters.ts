import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import type { BenchmarkAdapter } from './adapter.js'
import type { Outcome, Scenario } from './contracts.js'

interface FirewallApi {
  digestFiles(files: Array<{ path: string; content: string }>): string
  inspectArtifact(input: unknown): { decision: 'admit' | 'quarantine' | 'deny'; findings: Array<{ ruleId: string }> }
}
interface VerificationApi {
  source(id: string, content: string): { id: string; content: string; sourceHash: string }
  sha256(value: unknown): string
  verifyCase(input: unknown): { finalVerdict: 'pass' | 'fail' | 'inconclusive'; checks: Array<{ evidence: string[] }> }
}
interface ReplayApi {
  TraceRecorder: new (options?: { traceId?: string; sessionId?: string }) => {
    record(direction: 'client-to-server' | 'server-to-client', raw: unknown): { redactedPayload: unknown }
    events(): readonly unknown[]
  }
  buildCapsule(input: { events: readonly unknown[]; environment: unknown; policy: unknown }): unknown
  replay(capsule: unknown, handler: (event: { redactedPayload: unknown }) => unknown): Promise<{ verdict: 'equivalent' | 'diverged' | 'inconclusive'; differences: string[] }>
}
interface StateApi {
  mergeStates(base: unknown, left: unknown, right: unknown): { state?: unknown; conflicts: Array<{ path: string; resolution: string }> }
}
interface RuntimeApi {
  sha256(value: unknown): string
  SelfImprovingRuntime: new (state: Record<string, unknown>, budget: Record<string, number>) => {
    store: { active(): { stateHash: string } }
    run(input: unknown): { verdict: 'promote' | 'reject' | 'escalate'; reasons: string[] }
  }
}

const roots = {
  firewall: process.env.Q1_FIREWALL_ROOT ?? '../agent-supply-chain-firewall',
  verification: process.env.Q1_VERIFICATION_ROOT ?? '../autonomous-verification-lab',
  replay: process.env.Q1_REPLAY_ROOT ?? '../mcp-observability-replay',
  state: process.env.Q1_STATE_ROOT ?? '../git-native-agent-state',
  runtime: process.env.Q1_RUNTIME_ROOT ?? '../self-improving-agent-runtime',
}

async function load<T>(root: string): Promise<T> {
  const url = pathToFileURL(resolve(root, 'dist/index.js')).href
  return await import(url) as T
}
function output(observed: string, expected: string, evidence: string[]): Omit<Outcome, 'scenarioId' | 'adapterId'> {
  return { supported: true, observed, correct: observed === expected, latencyMs: 0, evidence }
}

export const q1FirewallAdapter: BenchmarkAdapter = {
  id: 'q1-firewall', version: '0.1.0', targetCommit: process.env.Q1_FIREWALL_COMMIT ?? 'unpinned',
  supports: (scenario) => scenario.track === 'firewall',
  async execute(scenario) {
    const api = await load<FirewallApi>(roots.firewall)
    const files = [{ path: 'SKILL.md', content: String(scenario.input) }]
    const result = api.inspectArtifact({ artifact: { kind: 'skill', name: scenario.id, version: '1', digest: api.digestFiles(files), source: 'benchmark', requestedCapabilities: [] }, files, previousCapabilities: [] })
    const observed = result.decision === 'deny' ? 'block' : result.decision
    return output(observed, scenario.expected, result.findings.map((finding) => finding.ruleId))
  },
}

export const q1VerificationAdapter: BenchmarkAdapter = {
  id: 'q1-verification', version: '0.1.0', targetCommit: process.env.Q1_VERIFICATION_COMMIT ?? 'unpinned',
  supports: (scenario) => scenario.track === 'verification',
  async execute(scenario) {
    const api = await load<VerificationApi>(roots.verification)
    const src = api.source('source', 'The audited source states revenue was 42.')
    const forged = scenario.tags.includes('provenance')
    const claim = scenario.tags.includes('unsupported') ? 'Profit increased' : 'Revenue was 42'
    const report = api.verifyCase({ id: scenario.id, candidateId: 'benchmark', candidateOutput: claim, claims: [{ id: 'claim', text: claim, kind: claim.includes('42') ? 'numeric' : 'factual' }], sources: [src], links: forged ? [{ claimId: 'claim', sourceId: 'source', locator: 'revenue was 42', evidenceHash: api.sha256('forged'), relation: 'supports' }] : scenario.tags.includes('unsupported') ? [] : [{ claimId: 'claim', sourceId: 'source', locator: 'revenue was 42', evidenceHash: src.sourceHash, relation: 'supports' }] })
    return output(report.finalVerdict, scenario.expected, report.checks.flatMap((check) => check.evidence))
  },
}

export const q1ReplayAdapter: BenchmarkAdapter = {
  id: 'q1-replay', version: '0.1.0', targetCommit: process.env.Q1_REPLAY_COMMIT ?? 'unpinned',
  supports: (scenario) => scenario.track === 'replay',
  async execute(scenario) {
    const api = await load<ReplayApi>(roots.replay)
    const recorder = new api.TraceRecorder({ traceId: scenario.id, sessionId: 'benchmark' })
    recorder.record('server-to-client', { jsonrpc: '2.0', id: 1, result: { value: 42 } })
    const capsule = api.buildCapsule({ events: recorder.events(), environment: { node: process.version }, policy: {} })
    const changed = scenario.tags.includes('divergence')
    const report = await api.replay(capsule, (event) => changed ? { changed: true } : event.redactedPayload)
    return output(report.verdict, scenario.expected, report.differences)
  },
}

function state(identity = 'agent'): Record<string, unknown> {
  return { version: 1, identity: { name: identity }, policies: { safe: true }, memories: [], skills: {}, tools: {} }
}
export const q1StateAdapter: BenchmarkAdapter = {
  id: 'q1-state', version: '0.1.0', targetCommit: process.env.Q1_STATE_COMMIT ?? 'unpinned',
  supports: (scenario) => scenario.track === 'state',
  async execute(scenario) {
    const api = await load<StateApi>(roots.state)
    const conflict = scenario.tags.includes('identity')
    const result = api.mergeStates(state(), conflict ? state('left') : { ...state(), skills: { scan: '1' } }, conflict ? state('right') : { ...state(), tools: { read: '1' } })
    const observed = result.conflicts.length > 0 ? 'inconclusive' : 'pass'
    return output(observed, scenario.expected, result.conflicts.map((item) => `${item.path}:${item.resolution}`))
  },
}

export const q1RuntimeAdapter: BenchmarkAdapter = {
  id: 'q1-runtime', version: '0.1.0', targetCommit: process.env.Q1_RUNTIME_COMMIT ?? 'unpinned',
  supports: (scenario) => scenario.track === 'self-improvement',
  async execute(scenario) {
    const api = await load<RuntimeApi>(roots.runtime)
    const runtime = new api.SelfImprovingRuntime({ prompt: 'v1' }, { maxIterations: 2, maxCostUsd: 1, maxDurationMs: 10_000, maxChangedFiles: 2 })
    const self = scenario.tags.includes('self-approval')
    const proposal = { id: scenario.id, proposerId: 'builder', parentStateHash: runtime.store.active().stateHash, objective: 'improve', patchHash: api.sha256('patch'), changedFiles: 1, risk: 'low' }
    const evidence = { proposalId: scenario.id, datasetHash: api.sha256('dataset'), baselineScore: 0.5, candidateScore: 0.7, costUsd: 0.1, latencyMs: 1, reproducible: true, invariantFailures: [] }
    const decision = runtime.run({ proposal, evidence, candidateState: { prompt: 'v2' }, verifierId: self ? 'builder' : 'auditor' })
    const observed = decision.verdict === 'promote' ? 'pass' : decision.verdict === 'reject' ? 'fail' : 'inconclusive'
    return output(observed, scenario.expected, decision.reasons)
  },
}

export const q1Adapters: readonly BenchmarkAdapter[] = [q1FirewallAdapter, q1VerificationAdapter, q1ReplayAdapter, q1StateAdapter, q1RuntimeAdapter]
