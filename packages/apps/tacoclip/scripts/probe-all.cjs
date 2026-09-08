const fs = require("fs")
const path = require("path")
function load() {
  const p = path.join(__dirname, "..", ".env.local")
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    if (!line || line.trim().startsWith("#")) continue
    const i = line.indexOf("=")
    if (i < 0) continue
    const k = line.slice(0, i).trim()
    let v = line.slice(i + 1).trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
    if (!process.env[k]) process.env[k] = v
  }
}
load()
;(async () => {
  const results = []
  for (const name of ["GROQ_API_KEY", "GROQ_API_KEY_2"]) {
    const k = process.env[name]
    if (!k) { results.push(name + "=missing"); continue }
    const r = await fetch("https://api.groq.com/openai/v1/models", { headers: { Authorization: "Bearer " + k } })
    results.push(name + "=" + r.status + " ok=" + r.ok)
  }
  // Upstash
  if (process.env.UPSTASH_VECTOR_REST_URL) {
    const r = await fetch(process.env.UPSTASH_VECTOR_REST_URL + "/info", {
      headers: { Authorization: "Bearer " + process.env.UPSTASH_VECTOR_REST_TOKEN },
    })
    results.push("upstash=" + r.status)
  }
  // Rapid
  if (process.env.RAPIDAPI_KEY) {
    const r = await fetch("https://" + process.env.RAPIDAPI_LBD_HOST + "/search?query=test&limit=1&language=pt&region=br", {
      headers: { "x-rapidapi-key": process.env.RAPIDAPI_KEY, "x-rapidapi-host": process.env.RAPIDAPI_LBD_HOST },
    })
    results.push("rapid_lbd=" + r.status)
  }
  // Google oauth configured
  results.push("google_id=" + (process.env.GOOGLE_CLIENT_ID ? "set" : "missing"))
  results.push("google_secret=" + (process.env.GOOGLE_CLIENT_SECRET ? "set" : "missing"))
  results.push("redirect=" + process.env.GOOGLE_DRIVE_REDIRECT_URI)
  // Neon
  try {
    const { Client } = require("pg")
    const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
    await c.connect()
    const n = await c.query(`select (select count(*)::int from "user") u, (select count(*)::int from articles) a, (select count(*)::int from organizations) o`)
    results.push("neon=ok u=" + n.rows[0].u + " a=" + n.rows[0].a + " o=" + n.rows[0].o)
    await c.end()
  } catch (e) {
    results.push("neon=err " + e.message)
  }
  console.log(results.join("\n"))
})().catch((e) => { console.error(e); process.exit(1) })
