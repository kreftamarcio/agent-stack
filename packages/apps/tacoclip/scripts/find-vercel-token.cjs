const fs = require("fs")
const path = require("path")
const os = require("os")

const home = os.homedir()
const candidates = [
  path.join(home, "AppData", "Roaming", "com.vercel.cli", "auth.json"),
  path.join(home, "AppData", "Local", "com.vercel.cli", "auth.json"),
  path.join(home, "AppData", "Roaming", "com.vercel.cli", "config.json"),
  path.join(home, "AppData", "Local", "com.vercel.cli", "config.json"),
  path.join(home, ".local", "share", "com.vercel.cli", "auth.json"),
  path.join(home, ".config", "com.vercel.cli", "auth.json"),
]

for (const f of candidates) {
  console.log(fs.existsSync(f) ? "FOUND " + f : "miss  " + f)
  if (fs.existsSync(f)) {
    try {
      const j = JSON.parse(fs.readFileSync(f, "utf8"))
      const keys = Object.keys(j)
      console.log("  keys:", keys.join(", "))
      if (j.token) console.log("  token len", String(j.token).length)
      if (j.authToken) console.log("  authToken len", String(j.authToken).length)
    } catch (e) {
      console.log("  parse err", e.message)
    }
  }
}

// walk Local com.vercel.cli shallow
const base = path.join(home, "AppData", "Local", "com.vercel.cli")
if (fs.existsSync(base)) {
  function walk(d, depth) {
    if (depth > 3) return
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) walk(p, depth + 1)
      else if (/json|config|auth|token/i.test(e.name)) console.log("file", p)
    }
  }
  walk(base, 0)
}

// env files for VERCEL_TOKEN
for (const f of [".env.local", ".env", ".env.production", ".env.prod"]) {
  if (!fs.existsSync(f)) continue
  for (const line of fs.readFileSync(f, "utf8").split(/\n/)) {
    if (/VERCEL_TOKEN|NOW_TOKEN/i.test(line) && line.includes("=")) {
      const k = line.split("=")[0].trim()
      const v = line
        .slice(line.indexOf("=") + 1)
        .trim()
        .replace(/^["']|["']$/g, "")
      console.log(f, k, "len=" + v.length)
    }
  }
}
