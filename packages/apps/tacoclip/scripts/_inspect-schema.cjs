const fs = require("fs")
const { Client } = require("pg")
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const t = line.trim()
  if (!t || t.startsWith("#")) continue
  const i = t.indexOf("=")
  if (i < 0) continue
  const k = t.slice(0, i).trim()
  let v = t.slice(i + 1).trim()
  if (!process.env[k]) process.env[k] = v
}
;(async () => {
  const c = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  })
  await c.connect()
  const cols = await c.query(
    `select column_name,is_nullable,column_default
     from information_schema.columns
     where table_name='agency_projects' order by ordinal_position`,
  )
  console.log("projects", cols.rows)
  const tables = await c.query(
    `select table_name from information_schema.tables
     where table_schema='public' and table_name ilike '%stage%'`,
  )
  console.log("stage tables", tables.rows)
  for (const t of tables.rows) {
    const r = await c.query(`select * from "${t.table_name}" limit 5`)
    console.log(t.table_name, r.rows)
  }
  const clients = await c.query(
    `select column_name from information_schema.columns where table_name='agency_clients'`,
  )
  console.log(
    "clients cols",
    clients.rows.map((x) => x.column_name),
  )
  await c.end()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
