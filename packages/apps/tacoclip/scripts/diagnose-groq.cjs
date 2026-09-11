/**
 * Diagnóstico Groq — não imprime secrets completos.
 * node scripts/diagnose-groq.cjs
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
    let v = line.slice(i + 1)
    // strip optional surrounding quotes only
    v = v.trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    // Do NOT skip if already set — allow re-load from primary file
    process.env[k] = v
  }
}

loadEnv(".env.local")

function inspect(name, raw) {
  if (raw == null || raw === "") {
    console.log(name, "MISSING")
    return null
  }
  const trimmed = raw.trim()
  const info = {
    len: raw.length,
    trimLen: trimmed.length,
    prefix: trimmed.slice(0, 7),
    suffix: trimmed.slice(-4),
    startsGsk: trimmed.startsWith("gsk_"),
    hasWhitespace: /\s/.test(raw),
    hasBOM: raw.charCodeAt(0) === 0xfeff,
    firstCodes: [...raw.slice(0, 5)].map((c) => c.charCodeAt(0)),
  }
  console.log(name, JSON.stringify(info))
  return trimmed
}

async function probe(label, key) {
  // 1) models
  const m = await fetch("https://api.groq.com/openai/v1/models", {
    headers: { Authorization: `Bearer ${key}` },
  })
  const mt = await m.text()
  console.log(label, "models", m.status, mt.slice(0, 160).replace(/\s+/g, " "))

  // 2) chat completions minimal
  const c = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.GROQ_CHAT_MODEL || "llama-3.1-8b-instant",
      messages: [{ role: "user", content: "ping" }],
      max_tokens: 5,
    }),
  })
  const ct = await c.text()
  console.log(label, "chat", c.status, ct.slice(0, 200).replace(/\s+/g, " "))
  return m.ok || c.ok
}

;(async () => {
  console.log("=== GROQ DIAG ===")
  const k1 = inspect("GROQ_API_KEY", process.env.GROQ_API_KEY)
  const k2 = inspect("GROQ_API_KEY_2", process.env.GROQ_API_KEY_2)
  const xai = inspect("XAI_API_KEY", process.env.XAI_API_KEY)
  const gw = inspect("AI_GATEWAY_API_KEY", process.env.AI_GATEWAY_API_KEY)

  // Compare with .env.production if different
  const prodPath = path.join(process.cwd(), ".env.production")
  if (fs.existsSync(prodPath)) {
    const prod = fs.readFileSync(prodPath, "utf8")
    const m = prod.match(/^GROQ_API_KEY=(.*)$/m)
    if (m) {
      let v = m[1].trim()
      if (
        (v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'"))
      )
        v = v.slice(1, -1)
      console.log(
        "prod vs local same key1?",
        v === process.env.GROQ_API_KEY,
        "prod len",
        v.length,
      )
    }
  }

  let any = false
  if (k1) any = (await probe("key1", k1)) || any
  if (k2) any = (await probe("key2", k2)) || any

  // Also try without filtering: raw as-is from file line
  const local = fs.readFileSync(".env.local", "utf8")
  for (const name of ["GROQ_API_KEY", "GROQ_API_KEY_2"]) {
    const re = new RegExp("^" + name + "=(.*)$", "m")
    const m = local.match(re)
    if (!m) continue
    let rawLine = m[1]
    // try with trailing junk stripped carefully
    const variants = [
      rawLine,
      rawLine.trim(),
      rawLine.replace(/^["']|["']$/g, "").trim(),
      rawLine.replace(/\r/g, "").trim(),
    ]
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i]
      if (!v || v === k1 || v === k2) continue
      console.log("variant", name, i, "len", v.length)
      await probe(name + "_v" + i, v)
    }
  }

  console.log("ANY_OK", any)
  process.exit(any ? 0 : 1)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
