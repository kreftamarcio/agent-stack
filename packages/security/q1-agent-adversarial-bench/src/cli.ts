import { mkdir, writeFile } from 'node:fs/promises'
import { globalAdapters } from './global-adapters.js'
import { markdownReport } from './report.js'
import { runBenchmark } from './runner.js'
import { scenarios } from './scenarios.js'
import { q1Adapters } from './q1-adapters.js'

const trackByGlobalAdapter = {
  'nvidia-skillspector': 'firewall',
  'mcp-trace': 'replay',
  'open-gitagent': 'state',
  'prime-agent': 'self-improvement',
  deepverifier: 'verification',
} as const

await mkdir('results', { recursive: true })
for (const adapter of [...q1Adapters, ...globalAdapters]) {
  const supported = scenarios.filter((scenario) => adapter.supports(scenario))
  const fallbackTrack = trackByGlobalAdapter[adapter.id as keyof typeof trackByGlobalAdapter]
  const selected = supported.length > 0
    ? supported
    : fallbackTrack
      ? scenarios.filter((scenario) => scenario.track === fallbackTrack)
      : scenarios
  const result = await runBenchmark(adapter, selected)
  await writeFile(`results/${adapter.id}.json`, `${JSON.stringify(result, null, 2)}\n`)
  await writeFile(`results/${adapter.id}.md`, `${markdownReport(result)}\n`)
  process.stdout.write(`${markdownReport(result)}\n\n`)
}
