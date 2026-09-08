/**
 * Valida refresh token Drive no Neon (sem imprimir tokens).
 * node scripts/probe-drive-token.cjs
 */
const fs = require("fs")
const path = require("path")
const crypto = require("crypto")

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

function getKey() {
  const raw =
    process.env.DRIVE_TOKEN_SECRET ||
    process.env.ENCRYPTION_KEY ||
    process.env.BETTER_AUTH_SECRET
  if (!raw) throw new Error("no crypto secret")
  return crypto.createHash("sha256").update(raw).digest()
}

function decryptToken(enc) {
  // format v1.iv.tag.ciphertext base64url — match lib/drive/crypto.ts
  if (!enc) return null
  const parts = enc.split(".")
  if (parts[0] !== "v1" || parts.length !== 4) {
    // try legacy
    throw new Error("unknown token format: " + parts[0])
  }
  const iv = Buffer.from(parts[1], "base64url")
  const tag = Buffer.from(parts[2], "base64url")
  const data = Buffer.from(parts[3], "base64url")
  const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8")
}

;(async () => {
  const { Client } = require("pg")
  const c = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  })
  await c.connect()
  const r = await c.query(
    `select id, email, encrypted_refresh_token, expires_at, scopes
     from google_accounts limit 3`,
  )
  console.log("accounts", r.rows.length)
  for (const row of r.rows) {
    console.log("email", row.email)
    console.log("scopes_set", Boolean(row.scopes))
    console.log("has_refresh", Boolean(row.encrypted_refresh_token))
    if (!row.encrypted_refresh_token) {
      console.log("RESULT: no refresh token — reconnect Drive OAuth")
      continue
    }
    let refresh
    try {
      refresh = decryptToken(row.encrypted_refresh_token)
      console.log("decrypt_ok", Boolean(refresh && refresh.length > 10))
    } catch (e) {
      console.log("decrypt_fail", e.message)
      continue
    }
    const body = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: refresh,
    })
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    })
    const j = await res.json()
    if (j.access_token) {
      console.log("RESULT: refresh OK, access token obtained")
      // light Drive about
      const about = await fetch(
        "https://www.googleapis.com/drive/v3/about?fields=user",
        { headers: { Authorization: `Bearer ${j.access_token}` } },
      )
      const aj = await about.json()
      console.log(
        "drive_about",
        about.status,
        aj.user ? aj.user.emailAddress : JSON.stringify(aj).slice(0, 120),
      )
    } else {
      console.log("RESULT: refresh FAIL", j.error, j.error_description?.slice?.(0, 80))
    }
  }
  await c.end()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
