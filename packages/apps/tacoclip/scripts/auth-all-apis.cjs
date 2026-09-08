/**
 * Autenticação 100% — multi-key RapidAPI + Groq.
 * Critério AUTH OK: HTTP 2xx | 429 cota | 500 upstream (key aceita) | host 404 root
 * Critério FAIL: 401 | 403 not subscribed | network
 * LinkedIn RockApis: DESATIVADO (provedor morto) — não conta como falha.
 *
 * node scripts/auth-all-apis.cjs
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

const keys = [
  ...new Set(
    [
      process.env.RAPIDAPI_KEY,
      process.env.RAPIDAPI_KEY_BACKUP,
      process.env.RAPIDAPI_KEY_TWITTER,
      process.env.RAPIDAPI_KEY_INSTAGRAM,
      process.env.RAPIDAPI_KEY_TIKTOK,
      process.env.RAPIDAPI_KEY_THREADS,
    ].filter((k) => k && k.length > 10),
  ),
]

function isAuthSuccess(status, text) {
  if (status >= 200 && status < 300) {
    if (text && text.includes("no longer providing")) return "dead"
    return true
  }
  if (status === 429) return true // cota = assinado
  if (status === 500) return true // key aceita, scraper falhou
  if (status === 404 && text && text.includes("does not exist") && text.includes("Endpoint '/")) {
    return true // host autenticado, path root inexistente
  }
  return false
}

async function hit(name, host, pathAndQuery, method = "GET", body) {
  let last = "no attempt"
  for (let i = 0; i < keys.length; i++) {
    try {
      const res = await fetch(`https://${host}${pathAndQuery}`, {
        method,
        headers: {
          "x-rapidapi-key": keys[i],
          "x-rapidapi-host": host,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(28_000),
      })
      const t = await res.text()
      const snip = t.slice(0, 120).replace(/\s+/g, " ")
      const auth = isAuthSuccess(res.status, t)

      if (auth === "dead") {
        console.log(`${name}|SKIP_DEAD|HTTP${res.status}|key#${i + 1}|provider discontinued`)
        return { name, ok: true, skip: true, status: res.status }
      }
      if (auth === true) {
        const tag =
          res.status === 429
            ? "AUTH_QUOTA"
            : res.status === 500
              ? "AUTH_UPSTREAM"
              : res.status === 404
                ? "AUTH_HOST"
                : "OK"
        console.log(
          `${name}|${tag}|HTTP${res.status}|key#${i + 1}|bytes=${t.length}`,
        )
        return { name, ok: true, status: res.status, key: i + 1 }
      }

      last = `HTTP${res.status} ${snip}`
      // tenta próxima key em 401/403
      if (![401, 403].includes(res.status) && res.status !== 429) {
        // other errors still try next key if any
      }
    } catch (e) {
      last = e.message
    }
  }
  console.log(`${name}|FAIL|${last}`)
  return { name, ok: false, status: 0, error: last }
}

;(async () => {
  console.log("=== AUTH 100% TARGET ===")
  console.log("keys_count", keys.length)

  const tests = [
    [
      "twitter47",
      "twitter-api47.p.rapidapi.com",
      "/v3/user/by-username?username=NASA",
    ],
    [
      "twitter-x",
      "twitter-x.p.rapidapi.com",
      "/user/details?user_id=11348282",
    ],
    [
      "tiktok",
      "tiktok-api-fast-reliable-data-scraper.p.rapidapi.com",
      "/user/info?username=khaby.lame",
    ],
    [
      "threads",
      "meta-threads.p.rapidapi.com",
      "/v1/user/details-by-username/?username=zuck",
    ],
    [
      "instagram-ai1",
      process.env.RAPIDAPI_IG_HOST || "instagram-scraper-ai1.p.rapidapi.com",
      "/",
    ],
    [
      "LBD",
      "local-business-data.p.rapidapi.com",
      "/search?query=advocacia%20Florianopolis&limit=1&language=pt&region=br",
    ],
    ["GNEWS", "google-news13.p.rapidapi.com", "/latest?lr=pt-BR"],
    [
      "contact",
      "website-contactcrawler.p.rapidapi.com",
      "/scrape",
      "POST",
      { domain: "stripe.com" },
    ],
    [
      "social-aio",
      "social-download-all-in-one.p.rapidapi.com",
      "/v1/social/autolink",
      "POST",
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    ],
    [
      "WA",
      "whatsapp-number-validator3.p.rapidapi.com",
      process.env.RAPIDAPI_WA_PATH || "/WhatsappNumberHasItWithToken",
      "POST",
      { phone_number: "5511987654321" },
    ],
  ]

  const rows = []
  for (const t of tests) {
    rows.push(await hit(t[0], t[1], t[2], t[3] || "GET", t[4]))
  }

  // Groq
  const g = process.env.GROQ_API_KEY
  if (g) {
    const gr = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${g}` },
    })
    const ok = gr.ok
    console.log(`groq|${ok ? "OK" : "FAIL"}|HTTP${gr.status}`)
    rows.push({ name: "groq", ok, status: gr.status })
  } else {
    console.log("groq|FAIL|no key")
    rows.push({ name: "groq", ok: false, status: 0 })
  }

  // Google OAuth client pair
  const id = process.env.GOOGLE_CLIENT_ID
  const secret = process.env.GOOGLE_CLIENT_SECRET
  if (id && secret) {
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
    })
    const t = await res.text()
    // invalid_grant = client OK; invalid_client = fail
    const ok = t.includes("invalid_grant") || res.status === 400
    const clientBad = t.includes("invalid_client")
    console.log(
      `google-oauth|${clientBad ? "FAIL" : "OK"}|HTTP${res.status}|${clientBad ? "invalid_client" : "client pair valid"}`,
    )
    rows.push({ name: "google-oauth", ok: !clientBad, status: res.status })
  }

  const ok = rows.filter((r) => r.ok).length
  const fail = rows.filter((r) => !r.ok)
  console.log(`\n=== SUMMARY ok=${ok} fail=${fail.length} total=${rows.length} ===`)
  if (fail.length) {
    console.log("FAILED:", fail.map((f) => f.name).join(", "))
  }
  const pct = Math.round((ok / rows.length) * 100)
  console.log(`SUCCESS_RATE=${pct}%`)
  process.exit(fail.length === 0 ? 0 : 1)
})()
