/**
 * Auditoria completa de APIs TACOCLIP (sem imprimir secrets).
 * node scripts/probe-all-apis.cjs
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

const results = []

async function check(name, required, fn) {
  try {
    const r = await fn()
    results.push({ name, required, ok: !!r.ok, detail: r.detail || "" })
    console.log(`${r.ok ? "OK" : "FAIL"} | ${required ? "REQ" : "opt"} | ${name}: ${r.detail || ""}`)
    return r.ok
  } catch (e) {
    results.push({ name, required, ok: false, detail: e.message })
    console.log(`FAIL | ${required ? "REQ" : "opt"} | ${name}: ${e.message}`)
    return false
  }
}

function mask(s) {
  if (!s) return "(vazio)"
  if (s.length < 10) return "***"
  return `${s.slice(0, 6)}…${s.slice(-4)} (len=${s.length})`
}

;(async () => {
  console.log("=== TACOCLIP API AUDIT ===\n")

  await check("Neon Postgres", true, async () => {
    const { Client } = require("pg")
    const c = new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
    await c.connect()
    const n = await c.query(`
      select
        (select count(*)::int from "user") as users,
        (select count(*)::int from sources) as sources,
        (select count(*)::int from articles) as articles,
        (select count(*)::int from organizations) as orgs,
        (select count(*)::int from articles where analysis_status = 'pending_analysis') as pending,
        (select count(*)::int from articles where analysis_status = 'analyzed') as analyzed
    `)
    let drive = { rows: [] }
    try {
      drive = await c.query(
        `select email, scopes is not null as has_scopes,
          encrypted_refresh_token is not null as has_refresh
         from google_accounts limit 5`,
      )
    } catch (e) {
      drive = { rows: [], err: e.message }
    }
    await c.end()
    const x = n.rows[0]
    return {
      ok: true,
      detail: `users=${x.users} sources=${x.sources} articles=${x.articles} pending_ia=${x.pending} analyzed=${x.analyzed} drive_accounts=${drive.rows.length}`,
    }
  })

  await check("BETTER_AUTH_SECRET", true, async () => ({
    ok: Boolean(process.env.BETTER_AUTH_SECRET && process.env.BETTER_AUTH_SECRET.length >= 32),
    detail: process.env.BETTER_AUTH_SECRET
      ? `set len=${process.env.BETTER_AUTH_SECRET.length}`
      : "missing",
  }))

  await check("CRON_SECRET", true, async () => ({
    ok: Boolean(process.env.CRON_SECRET),
    detail: process.env.CRON_SECRET ? "set" : "missing",
  }))

  await check("BETTER_AUTH_URL", true, async () => ({
    ok: Boolean(process.env.BETTER_AUTH_URL),
    detail: process.env.BETTER_AUTH_URL || "missing",
  }))

  // Groq
  const groqKeys = [process.env.GROQ_API_KEY, process.env.GROQ_API_KEY_2]
    .map((k) => k?.trim())
    .filter((k) => k && k.startsWith("gsk_"))

  // Groq LLM: required for chat pleno; batch de menções tem fallback local.
  await check("Groq API (LLM chat)", false, async () => {
    if (!groqKeys.length) return { ok: false, detail: "no gsk_ keys" }
    const statuses = []
    for (let i = 0; i < groqKeys.length; i++) {
      const res = await fetch("https://api.groq.com/openai/v1/models", {
        headers: { Authorization: `Bearer ${groqKeys[i]}` },
        signal: AbortSignal.timeout(15000),
      })
      const body = await res.text()
      statuses.push(`#${i + 1} ${mask(groqKeys[i])} HTTP${res.status}`)
      if (res.ok) return { ok: true, detail: `key #${i + 1} ok · ${statuses.join(" · ")}` }
      if (i === 0) statuses[0] += ` ${body.slice(0, 80).replace(/\s+/g, " ")}`
    }
    return {
      ok: false,
      detail: statuses.join(" | ") + " · batch usa fallback local-heuristic",
    }
  })

  await check("Batch IA local fallback", true, async () => {
    // Sempre disponível no código (AI_LOCAL_FALLBACK !== false)
    const disabled = process.env.AI_LOCAL_FALLBACK === "false"
    return {
      ok: !disabled,
      detail: disabled
        ? "AI_LOCAL_FALLBACK=false — fila depende 100% do Groq"
        : "ativo — fila processa sem LLM se Groq 401",
    }
  })

  // Google OAuth client (token endpoint with invalid grant should not be invalid_client)
  await check("Google OAuth client", true, async () => {
    const id = process.env.GOOGLE_CLIENT_ID?.trim()
    const secret = process.env.GOOGLE_CLIENT_SECRET?.trim()
    if (!id || !secret) return { ok: false, detail: "CLIENT_ID/SECRET missing" }
    const body = new URLSearchParams({
      client_id: id,
      client_secret: secret,
      grant_type: "refresh_token",
      refresh_token: "invalid_probe_token",
    })
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(12000),
    })
    const j = await res.json().catch(() => ({}))
    // invalid_client = secret/id wrong; invalid_grant = client OK
    if (j.error === "invalid_client") {
      return { ok: false, detail: "invalid_client — regenerar secret no GCP" }
    }
    if (j.error === "invalid_grant" || res.status === 400) {
      return { ok: true, detail: `client pair valid (${j.error || res.status})` }
    }
    return { ok: res.ok, detail: JSON.stringify(j).slice(0, 100) }
  })

  await check("Drive STRICT config", true, async () => {
    const strict = process.env.DRIVE_STRICT_MODE !== "false"
    const emails = (process.env.DRIVE_ALLOWED_EMAILS || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
    const ok =
      process.env.DRIVE_ENABLED === "true" &&
      emails.includes("tacoassessoria@gmail.com") &&
      process.env.DRIVE_FULL_ACCESS !== "true"
    return {
      ok,
      detail: `enabled=${process.env.DRIVE_ENABLED} strict=${process.env.DRIVE_STRICT_MODE} emails=${emails.join(",") || "(default)"} full=${process.env.DRIVE_FULL_ACCESS}`,
    }
  })

  await check("Upstash Vector", true, async () => {
    if (!process.env.UPSTASH_VECTOR_REST_URL || !process.env.UPSTASH_VECTOR_REST_TOKEN) {
      return { ok: false, detail: "not configured" }
    }
    const res = await fetch(`${process.env.UPSTASH_VECTOR_REST_URL}/info`, {
      headers: {
        Authorization: `Bearer ${process.env.UPSTASH_VECTOR_REST_TOKEN}`,
      },
      signal: AbortSignal.timeout(12000),
    })
    return { ok: res.ok, detail: res.ok ? "ok" : `HTTP ${res.status}` }
  })

  await check("RapidAPI (local-business)", true, async () => {
    const key = process.env.RAPIDAPI_KEY || process.env.RAPIDAPI_KEY_BACKUP
    if (!key) return { ok: false, detail: "missing key" }
    const host =
      process.env.RAPIDAPI_LBD_HOST || "local-business-data.p.rapidapi.com"
    const res = await fetch(
      `https://${host}/search?query=advocacia%20Florianopolis&limit=1&language=pt&region=br`,
      {
        headers: {
          "x-rapidapi-key": key,
          "x-rapidapi-host": host,
        },
        signal: AbortSignal.timeout(15000),
      },
    )
    return { ok: res.ok, detail: res.ok ? "ok" : `HTTP ${res.status}` }
  })

  // Optional Rapid hosts — mark opt
  const rapidHosts = [
    ["RAPIDAPI_HOST", process.env.RAPIDAPI_HOST || "website-contactcrawler.p.rapidapi.com"],
    ["RAPIDAPI_GNEWS13_HOST", process.env.RAPIDAPI_GNEWS13_HOST],
    ["RAPIDAPI_WA_HOST", process.env.RAPIDAPI_WA_HOST],
    ["RAPIDAPI_IG_HOST", process.env.RAPIDAPI_IG_HOST],
    ["RAPIDAPI_MAPS2_HOST", process.env.RAPIDAPI_MAPS2_HOST],
    ["RAPIDAPI_LINKEDIN_HOST", process.env.RAPIDAPI_LINKEDIN_HOST],
    ["RAPIDAPI_LI8_HOST", process.env.RAPIDAPI_LI8_HOST],
    ["RAPIDAPI_SOCIAL_HOST", process.env.RAPIDAPI_SOCIAL_HOST],
  ]

  for (const [envKey, host] of rapidHosts) {
    if (!host) {
      await check(`Rapid host ${envKey}`, false, async () => ({
        ok: false,
        detail: "not set",
      }))
      continue
    }
    await check(`Rapid host ${envKey}`, false, async () => {
      // DNS/HTTP reachability only — not all hosts support GET /
      try {
        const res = await fetch(`https://${host}/`, {
          method: "GET",
          headers: {
            "x-rapidapi-key": process.env.RAPIDAPI_KEY || "",
            "x-rapidapi-host": host,
          },
          signal: AbortSignal.timeout(8000),
        })
        // 401/403/404 all mean host reachable + key accepted or rejected
        const reachable = res.status > 0 && res.status < 600
        return {
          ok: reachable && res.status !== 0,
          detail: `HTTP ${res.status} · ${host}`,
        }
      } catch (e) {
        return { ok: false, detail: e.message }
      }
    })
  }

  await check("YouTube Data API", false, async () => {
    const key = process.env.YOUTUBE_API_KEY?.trim()
    if (!key) return { ok: false, detail: "not set (optional)" }
    if (key === process.env.BETTER_AUTH_SECRET) {
      return { ok: false, detail: "invalid: same as BETTER_AUTH_SECRET" }
    }
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=test&maxResults=1&type=video&key=${encodeURIComponent(key)}`
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) })
    return { ok: res.ok, detail: res.ok ? "ok" : `HTTP ${res.status}` }
  })

  // Local HTTP routes if server up
  const base = process.env.PROBE_BASE || "http://127.0.0.1:3000"
  await check("Local /sign-in", false, async () => {
    const res = await fetch(`${base}/sign-in`, { signal: AbortSignal.timeout(8000) })
    return { ok: res.ok, detail: `HTTP ${res.status}` }
  })

  await check("Local /api/health unauth", false, async () => {
    const res = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(8000) })
    return {
      ok: res.status === 401,
      detail: `expected 401 got ${res.status}`,
    }
  })

  if (process.env.CRON_SECRET) {
    await check("Local /api/health cron", false, async () => {
      const res = await fetch(`${base}/api/health`, {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
        signal: AbortSignal.timeout(30000),
      })
      if (!res.ok) return { ok: false, detail: `HTTP ${res.status}` }
      const j = await res.json()
      return {
        ok: j.ok === true || j.status === "healthy" || j.status === "degraded",
        detail: `status=${j.status} checks=${(j.checks || []).map((c) => c.id + ":" + (c.ok ? "ok" : "fail")).join(",")}`,
      }
    })

    await check("Local /api/analyze auth gate", false, async () => {
      const bad = await fetch(`${base}/api/analyze`, { method: "POST", signal: AbortSignal.timeout(8000) })
      return { ok: bad.status === 401, detail: `unauth HTTP ${bad.status}` }
    })

    await check("Local /api/ingest auth gate", false, async () => {
      const bad = await fetch(`${base}/api/ingest`, { method: "POST", signal: AbortSignal.timeout(8000) })
      return { ok: bad.status === 401, detail: `unauth HTTP ${bad.status}` }
    })
  }

  console.log("\n=== SUMMARY ===")
  const req = results.filter((r) => r.required)
  const reqFail = req.filter((r) => !r.ok)
  const optFail = results.filter((r) => !r.required && !r.ok)
  console.log(`required: ${req.length - reqFail.length}/${req.length} ok`)
  console.log(`optional: ${results.filter((r) => !r.required && r.ok).length}/${results.filter((r) => !r.required).length} ok`)
  if (reqFail.length) {
    console.log("REQUIRED FAILURES:")
    reqFail.forEach((r) => console.log(`  - ${r.name}: ${r.detail}`))
  }
  if (optFail.length) {
    console.log("OPTIONAL FAILURES:")
    optFail.forEach((r) => console.log(`  - ${r.name}: ${r.detail}`))
  }

  fs.writeFileSync(
    path.join(process.cwd(), "API-AUDIT-REPORT.json"),
    JSON.stringify({ ts: new Date().toISOString(), results, reqFail, optFail }, null, 2),
  )
  console.log("\nWrote API-AUDIT-REPORT.json")
  process.exit(reqFail.length ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
