import { readFile } from 'node:fs/promises'
import { SelfImprovingRuntime, type EvolutionRun } from './index.js'

async function main(): Promise<void> {
  const path = process.argv[2]
  if (!path) throw new Error('Usage: npm run run -- <run.json>')
  const raw = JSON.parse(await readFile(path, 'utf8')) as { initialState: Record<string, unknown>; budget: ConstructorParameters<typeof SelfImprovingRuntime>[1]; run: EvolutionRun }
  const runtime = new SelfImprovingRuntime(raw.initialState, raw.budget)
  const decision = runtime.run(raw.run)
  process.stdout.write(`${JSON.stringify({ decision, active: runtime.store.active(), ledger: runtime.ledger.entries() }, null, 2)}\n`)
  process.exitCode = decision.verdict === 'promote' ? 0 : decision.verdict === 'escalate' ? 2 : 3
}
main().catch((error: unknown) => { process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`); process.exitCode = 1 })
