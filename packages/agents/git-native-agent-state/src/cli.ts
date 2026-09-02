import { readFile } from 'node:fs/promises'
import { materialize } from './materialize.js'

async function main(): Promise<void> {
  const path = process.argv[2]
  if (!path) throw new Error('Usage: npm run state -- <tree.json>')
  const tree = JSON.parse(await readFile(path, 'utf8')) as Record<string, string>
  process.stdout.write(`${JSON.stringify(materialize(tree), null, 2)}\n`)
}
main().catch((error: unknown) => { process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`); process.exitCode = 1 })
