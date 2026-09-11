/**
 * Aplica drizzle/0003_agent_runs.sql no Neon (idempotente).
 * Uso: node scripts/apply-agent-runs.cjs
 */
const { Client } = require("pg")
const fs = require("fs")
const path = require("path")

function loadEnvLocal() {
  const p = path.join(__dirname, "..", ".env.local")
  if (!fs.existsSync(p)) return
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/)
    if (!m) continue
    let v = m[2].trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    if (!process.env[m[1]]) process.env[m[1]] = v
  }
}

async function main() {
  loadEnvLocal()
  const url = process.env.DATABASE_URL
  if (!url) {
    console.error("DATABASE_URL ausente")
    process.exit(1)
  }

  const sqlPath = path.join(__dirname, "..", "drizzle", "0003_agent_runs.sql")
  const sql = fs.readFileSync(sqlPath, "utf8")

  const client = new Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()
  await client.query(sql)

  const reg = await client.query(
    "SELECT to_regclass('public.agent_runs') AS t",
  )
  const cnt = await client.query(
    "SELECT count(*)::int AS n FROM agent_runs",
  )
  console.log("agent_runs table:", reg.rows[0].t)
  console.log("agent_runs rows:", cnt.rows[0].n)

  // quick org check
  const orgs = await client.query(
    "SELECT id, name FROM organizations LIMIT 3",
  )
  console.log(
    "orgs:",
    orgs.rows.map((r) => `${r.name} (${r.id.slice(0, 8)}…)`).join(", ") ||
      "(none)",
  )

  await client.end()
  console.log("✅ migration 0003 applied")
}

main().catch((e) => {
  console.error(e.message || e)
  process.exit(1)
})
