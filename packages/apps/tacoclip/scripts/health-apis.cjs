/**
 * Diagnóstico local das APIs (sem imprimir secrets).
 * Uso: node scripts/health-apis.cjs
 */
const fs = require("fs")
const path = require("path")

function loadEnv(file) {
  const full = path.join(process.cwd(), file)
  if (!fs.existsSync(full)) return
  for (const line of fs.readFileSync(full, "utf8").split(/\r?\n/)) {
    if (!line || line.trim().startsWith("#")) continue
    const i = line.indexOf("=")
    if (i < 0) continue
    const k = line.slice(0, i).trim()
    let v = line.slice(i + 1).trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    if (!process.env[k]) process.env[k] = v
  }
}

loadEnv(".env.local")
loadEnv(".env")

async function check(name, fn) {
  try {
    const r = await fn()
    console.log(`${r.ok ? "✅" : "❌"} ${name}: ${r.detail || (r.ok ? "ok" : "fail")}`)
    return r.ok
  } catch (e) {
    console.log(`❌ ${name}: ${e.message}`)
    return false
  }
}

;(async () => {
  console.log("TACOCLIP — health APIs\n")

  await check("Neon", async () => {
    const { Client } = require("pg")
    const c = new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
    await c.connect()
    const r = await c.query("select 1 as ok")
    const n = await c.query(
      `select
        (select count(*)::int from "user") as users,
        (select count(*)::int from sources) as sources,
        (select count(*)::int from articles) as articles,
        (select count(*)::int from organizations) as orgs`,
    )
    await c.end()
    const x = n.rows[0]
    return {
      ok: r.rows[0].ok === 1,
      detail: `users=${x.users} sources=${x.sources} articles=${x.articles} orgs=${x.orgs}`,
    }
  })

  await check("Better Auth secret", async () => ({
    ok: Boolean(process.env.BETTER_AUTH_SECRET?.length >= 32),
    detail: process.env.BETTER_AUTH_SECRET
      ? `set (len=${process.env.BETTER_AUTH_SECRET.length})`
      : "missing",
  }))

  await check("CRON_SECRET", async () => ({
    ok: Boolean(process.env.CRON_SECRET),
    detail: process.env.CRON_SECRET ? "set" : "missing",
  }))

  const groqKeys = [
    process.env.GROQ_API_KEY,
    process.env.GROQ_API_KEY1,
    process.env.GROQ_API_KEY_2,
  ]
    .map((k) => k?.trim())
    .filter((k) => k && k.startsWith("gsk_"))

  await check("Groq", async () => {
    if (!groqKeys.length) return { ok: false, detail: "no keys" }
    for (let i = 0; i < groqKeys.length; i++) {
      const res = await fetch("https://api.groq.com/openai/v1/models", {
        headers: { Authorization: `Bearer ${groqKeys[i]}` },
      })
      if (res.ok) return { ok: true, detail: `key #${i + 1} ok` }
    }
    return {
      ok: false,
      detail: `${groqKeys.length} key(s) present but 401 — regenerate at console.groq.com`,
    }
  })

  await check("YouTube", async () => {
    const key = process.env.YOUTUBE_API_KEY?.trim()
    if (!key) return { ok: false, detail: "not set (optional)" }
    if (key === process.env.BETTER_AUTH_SECRET) {
      return { ok: false, detail: "invalid: same as BETTER_AUTH_SECRET" }
    }
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=test&maxResults=1&key=${encodeURIComponent(key)}`
    const res = await fetch(url)
    return { ok: res.ok, detail: res.ok ? "ok" : `HTTP ${res.status}` }
  })

  await check("Upstash Vector", async () => {
    if (!process.env.UPSTASH_VECTOR_REST_URL || !process.env.UPSTASH_VECTOR_REST_TOKEN) {
      return { ok: false, detail: "not configured" }
    }
    const res = await fetch(`${process.env.UPSTASH_VECTOR_REST_URL}/info`, {
      headers: {
        Authorization: `Bearer ${process.env.UPSTASH_VECTOR_REST_TOKEN}`,
      },
    })
    return { ok: res.ok, detail: res.ok ? "ok" : `HTTP ${res.status}` }
  })

  await check("RapidAPI", async () => {
    if (!process.env.RAPIDAPI_KEY) return { ok: false, detail: "missing key" }
    const host =
      process.env.RAPIDAPI_LBD_HOST || "local-business-data.p.rapidapi.com"
    const res = await fetch(
      `https://${host}/search?query=advocacia%20Florianopolis&limit=1&language=pt&region=br`,
      {
        headers: {
          "x-rapidapi-key": process.env.RAPIDAPI_KEY,
          "x-rapidapi-host": host,
        },
      },
    )
    return { ok: res.ok, detail: res.ok ? "ok" : `HTTP ${res.status}` }
  })

  console.log("\nHosts RapidAPI configurados:")
  for (const k of Object.keys(process.env).filter((x) =>
    x.startsWith("RAPIDAPI_") && x.includes("HOST"),
  ).sort()) {
    console.log(`  ${k}=${process.env[k]}`)
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
