/** Procura chaves gsk_/xai- em envs locais sem imprimir o secret completo */
const fs = require("fs")
const path = require("path")

const roots = [
  process.cwd(),
  path.join(process.env.USERPROFILE || "", "Desktop"),
  path.join(process.env.USERPROFILE || "", "Documents"),
  path.join(process.env.USERPROFILE || "", "tacoclip1"),
]

const found = []

function walk(dir, depth = 0) {
  if (depth > 3) return
  let entries
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const e of entries) {
    if (
      e.name === "node_modules" ||
      e.name === ".git" ||
      e.name === ".next" ||
      e.name === "AppData"
    )
      continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, depth + 1)
    else if (
      /^\.env/i.test(e.name) ||
      /\.local$/i.test(e.name) ||
      e.name.endsWith(".env")
    ) {
      try {
        const t = fs.readFileSync(p, "utf8")
        const re =
          /(?:GROQ_API_KEY|GROQ_API_KEY_2|XAI_API_KEY|OPENAI_API_KEY|AI_GATEWAY_API_KEY)\s*=\s*["']?([^\s"']+)/g
        let m
        while ((m = re.exec(t))) {
          const val = m[1]
          found.push({
            file: p,
            key: m[0].split("=")[0].trim(),
            prefix: val.slice(0, 8),
            len: val.length,
          })
        }
      } catch {
        /* skip */
      }
    }
  }
}

for (const r of roots) {
  if (r && fs.existsSync(r)) walk(r, 0)
}

console.log("candidates", found.length)
const uniq = new Map()
for (const f of found) {
  const id = f.prefix + ":" + f.len
  if (!uniq.has(id)) uniq.set(id, f)
  else uniq.get(id).file += " | " + f.file
}
for (const f of uniq.values()) {
  console.log(JSON.stringify(f))
}
