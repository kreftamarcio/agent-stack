/** Aplica drizzle/0004_drive_files.sql */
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
    )
      v = v.slice(1, -1)
    if (!process.env[m[1]]) process.env[m[1]] = v
  }
}

async function main() {
  loadEnvLocal()
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()
  const sql = fs.readFileSync(
    path.join(__dirname, "..", "drizzle", "0004_drive_files.sql"),
    "utf8",
  )
  await client.query(sql)
  const r = await client.query("SELECT to_regclass('public.drive_files') AS t")
  console.log("drive_files:", r.rows[0].t)
  await client.end()
  console.log("✅ migration 0004 applied")
}

main().catch((e) => {
  console.error(e.message || e)
  process.exit(1)
})
