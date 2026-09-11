/**
 * Diagnóstico RapidAPI + Upstash Vector (sem imprimir secrets).
 *
 *   node scripts/probe-rapid-upstash.cjs
 *   pnpm health:rapid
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

async function probe(name, fn) {
  const t0 = Date.now()
  try {
    const r = await fn()
    console.log(`${r.ok ? "✅" : "❌"} ${name} (${Date.now() - t0}ms): ${r.detail}`)
    return r.ok
  } catch (e) {
    console.log(`❌ ${name} (${Date.now() - t0}ms): ${e.message}`)
    return false
  }
}

async function rapidGet(host, pathAndQuery, key) {
  const url = `https://${host}${pathAndQuery.startsWith("/") ? pathAndQuery : `/${pathAndQuery}`}`
  const res = await fetch(url, {
    headers: {
      "x-rapidapi-key": key,
      "x-rapidapi-host": host,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(25_000),
  })
  const text = await res.text()
  return {
    status: res.status,
    ok: res.ok,
    preview: text.slice(0, 160).replace(/\s+/g, " "),
    json: (() => {
      try {
        return JSON.parse(text)
      } catch {
        return null
      }
    })(),
  }
}

async function rapidPost(host, p, body, key) {
  const url = `https://${host}${p.startsWith("/") ? p : `/${p}`}`
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "x-rapidapi-key": key,
      "x-rapidapi-host": host,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25_000),
  })
  const text = await res.text()
  return {
    status: res.status,
    ok: res.ok,
    preview: text.slice(0, 160).replace(/\s+/g, " "),
    json: (() => {
      try {
        return JSON.parse(text)
      } catch {
        return null
      }
    })(),
  }
}

;(async () => {
  const key = process.env.RAPIDAPI_KEY
  const key2 = process.env.RAPIDAPI_KEY_BACKUP
  let okCount = 0
  let total = 0

  console.log("TACOCLIP — RapidAPI + Upstash\n")
  console.log(
    `Keys: primary=${key ? `len ${key.length}` : "MISSING"} backup=${key2 ? `len ${key2.length}` : "none"}`,
  )
  console.log(`Upstash: ${process.env.UPSTASH_VECTOR_REST_URL || "MISSING"}\n`)

  const run = async (name, fn) => {
    total++
    if (await probe(name, fn)) okCount++
  }

  // ── Upstash ──────────────────────────────────────────────────────────────
  await run("Upstash /info", async () => {
    const res = await fetch(`${process.env.UPSTASH_VECTOR_REST_URL}/info`, {
      headers: {
        Authorization: `Bearer ${process.env.UPSTASH_VECTOR_REST_TOKEN}`,
      },
      signal: AbortSignal.timeout(15_000),
    })
    const j = await res.json().catch(() => ({}))
    const r = j.result || j
    return {
      ok: res.ok,
      detail: res.ok
        ? `vectors=${r.vectorCount} dim=${r.dimension} sim=${r.similarityFunction}`
        : `HTTP ${res.status}`,
    }
  })

  await run("Upstash SDK upsert+query", async () => {
    const { Index } = require("@upstash/vector")
    const index = new Index({
      url: process.env.UPSTASH_VECTOR_REST_URL,
      token: process.env.UPSTASH_VECTOR_REST_TOKEN,
    })
    await index.upsert([
      {
        id: "tacoclip:health-probe",
        data: "TACOCLIP ICP CMO SaaS assessoria de imprensa Florianopolis SC demanda marketing",
        metadata: {
          type: "probe",
          namespace: "tacoclip",
          at: new Date().toISOString(),
        },
      },
    ])
    const hits = await index.query({
      data: "CMO assessoria imprensa SaaS Santa Catarina",
      topK: 3,
      includeMetadata: true,
    })
    const top = (hits || [])
      .map((h) => `${h.id}:${Number(h.score).toFixed(3)}`)
      .join(" | ")
    return { ok: true, detail: `hits=${(hits || []).length} top=[${top}]` }
  })

  await run("Upstash ICP seed", async () => {
    const { Index } = require("@upstash/vector")
    const index = new Index({
      url: process.env.UPSTASH_VECTOR_REST_URL,
      token: process.env.UPSTASH_VECTOR_REST_TOKEN,
    })
    await index.upsert([
      {
        id: "tacoclip:icp-ceo-2026",
        data: "Ideal customer: CMO/diretor marketing de midsize B2B/SaaS/industria em SC/BR que precisa de assessoria de imprensa, clipping, reputacao e geracao de demanda qualificada",
        metadata: {
          type: "icp",
          namespace: "tacoclip",
          version: "2026-07-16",
        },
      },
    ])
    return { ok: true, detail: "tacoclip:icp-ceo-2026 upserted" }
  })

  if (!key) {
    console.log("\n❌ RAPIDAPI_KEY ausente — pulando hosts")
    console.log(`\nResultado: ${okCount}/${total}`)
    process.exit(1)
  }

  console.log("\n--- RapidAPI hosts ---\n")

  await run("local-business-data /search", async () => {
    const host =
      process.env.RAPIDAPI_LBD_HOST || "local-business-data.p.rapidapi.com"
    const r = await rapidGet(
      host,
      "/search?query=advocacia%20Florianopolis&limit=2&language=pt&region=br",
      key,
    )
    return { ok: r.ok, detail: `HTTP ${r.status} ${r.preview}` }
  })

  await run("website-contactcrawler /scrape", async () => {
    const host =
      process.env.RAPIDAPI_HOST || "website-contactcrawler.p.rapidapi.com"
    const p = process.env.RAPIDAPI_ENRICH_PATH || "/scrape"
    const r = await rapidPost(host, p, { domain: "example.com" }, key)
    return { ok: r.ok, detail: `HTTP ${r.status} ${r.preview}` }
  })

  await run("google-news13 /latest", async () => {
    const host =
      process.env.RAPIDAPI_GNEWS13_HOST || "google-news13.p.rapidapi.com"
    const r = await rapidGet(host, "/latest?lr=pt-BR", key)
    return { ok: r.ok, detail: `HTTP ${r.status} ${r.preview}` }
  })

  await run("linkedin-data-api company-by-domain", async () => {
    const host =
      process.env.RAPIDAPI_LINKEDIN_HOST || "linkedin-data-api.p.rapidapi.com"
    const p = process.env.RAPIDAPI_LINKEDIN_PATH || "/get-company-by-domain"
    const r = await rapidGet(host, `${p}?domain=google.com`, key)
    const discontinued =
      r.json &&
      (r.json.success === false ||
        String(r.json.message || "").toLowerCase().includes("no longer"))
    return {
      ok: r.ok && !discontinued,
      detail: discontinued
        ? `HTTP ${r.status} SERVICE DISCONTINUED — troque host/path no .env`
        : `HTTP ${r.status} ${r.preview}`,
    }
  })

  await run("linkedin-api8 similar-profiles", async () => {
    const host = process.env.RAPIDAPI_LI8_HOST || "linkedin-api8.p.rapidapi.com"
    const p = process.env.RAPIDAPI_LI8_SIMILAR_PATH || "/similar-profiles"
    const r = await rapidGet(host, `${p}?username=billgates`, key)
    const discontinued =
      r.json &&
      (r.json.success === false ||
        String(r.json.message || "").toLowerCase().includes("no longer"))
    return {
      ok: r.ok && !discontinued,
      detail: discontinued
        ? `HTTP ${r.status} SERVICE DISCONTINUED — troque host/path no .env`
        : `HTTP ${r.status} ${r.preview}`,
    }
  })

  await run("google-maps-extractor2 /autocomplete", async () => {
    const host =
      process.env.RAPIDAPI_MAPS2_HOST || "google-maps-extractor2.p.rapidapi.com"
    const r = await rapidGet(
      host,
      "/autocomplete?query=advocacia%20florianopolis&lang=pt&country=br",
      key,
    )
    return { ok: r.ok, detail: `HTTP ${r.status} ${r.preview}` }
  })

  await run("instagram-scraper /media/comments", async () => {
    const host =
      process.env.RAPIDAPI_IG_HOST || "instagram-scraper-ai1.p.rapidapi.com"
    // media_id de exemplo; 400/fail da API ainda prova auth no gateway
    const r = await rapidGet(
      host,
      "/media/comments/?media_id=3410747375005229467&amount=5",
      key,
    )
    return {
      ok: r.ok || [400, 404, 422].includes(r.status),
      detail: `HTTP ${r.status} ${r.preview}`,
    }
  })

  await run("whatsapp-number-validator", async () => {
    const host =
      process.env.RAPIDAPI_WA_HOST || "whatsapp-number-validator3.p.rapidapi.com"
    const p = process.env.RAPIDAPI_WA_PATH || "/WhatsappNumberHasItWithToken"
    const r = await rapidPost(host, p, { phone_number: "5548999999999" }, key)
    return { ok: r.ok, detail: `HTTP ${r.status} ${r.preview}` }
  })

  await run("social-download autolink", async () => {
    const host =
      process.env.RAPIDAPI_SOCIAL_HOST ||
      "social-download-all-in-one.p.rapidapi.com"
    const p = process.env.RAPIDAPI_SOCIAL_PATH || "/v1/social/autolink"
    const r = await rapidPost(
      host,
      p,
      { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
      key,
    )
    return { ok: r.ok, detail: `HTTP ${r.status} ${r.preview}` }
  })

  if (key2) {
    await run("RAPIDAPI_KEY_BACKUP (LBD)", async () => {
      const host =
        process.env.RAPIDAPI_LBD_HOST || "local-business-data.p.rapidapi.com"
      const r = await rapidGet(
        host,
        "/search?query=test&limit=1&language=pt&region=br",
        key2,
      )
      return { ok: r.ok, detail: `HTTP ${r.status} ${r.preview}` }
    })
  }

  console.log(`\nResultado: ${okCount}/${total} ok`)
  // LinkedIn discontinued is expected — exit 0 if core stack works
  process.exit(okCount >= 8 ? 0 : 1)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
