import { readFile } from 'node:fs/promises'
import { inspectArtifact } from './firewall.js'

async function main(): Promise<void> {
  const inputPath = process.argv[2]
  if (!inputPath) throw new Error('Usage: npm run scan -- <scan-input.json>')
  const raw = JSON.parse(await readFile(inputPath, 'utf8')) as unknown
  const result = inspectArtifact(raw)
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)
  process.exitCode = result.decision === 'admit' ? 0 : result.decision === 'quarantine' ? 2 : 3
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)
  process.stderr.write(`${message}\n`)
  process.exitCode = 1
})
