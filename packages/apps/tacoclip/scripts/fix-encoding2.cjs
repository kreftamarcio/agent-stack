const fs = require("fs")
const path = require("path")

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".next", ".vercel", ".git"].includes(e.name)) continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (/\.(tsx|ts|css|md|json|cjs|js)$/.test(e.name)) out.push(p)
  }
  return out
}

const MAP = [
  ["çõ", "çõ"],
  ["çã", "çã"],
  ["õ", "õ"],
  ["ú", "ú"],
  ["Ú", "Ú"],
  ["á", "á"],
  ["é", "é"],
  ["í", "í"],
  ["ó", "ó"],
  ["ã", "ã"],
  ["ç", "ç"],
  ["â", "â"],
  ["ê", "ê"],
  ["ô", "ô"],
  ["à", "à"],
  ["É", "É"],
  ["Ç", "Ç"],
  ["·", "·"],
  ["·", "·"],
  ["—", "—"],
  ["–", "–"],
  ["…", "…"],
  ["'", "'"],
  ["'", "'"],
  ["→", "→"],
  ["─", "─"],
]

const PHRASES = [
  ["Regiões", "Regiões"],
  ["menções", "menções"],
  ["Menções", "Menções"],
  ["organizações", "organizações"],
  ["Organizações", "Organizações"],
  ["Citações", "Citações"],
  ["Sugestões", "Sugestões"],
  ["Configurações", "Configurações"],
  ["Integrações", "Integrações"],
  ["Automações", "Automações"],
  ["automações", "automações"],
  ["Última", "Última"],
  ["Área", "Área"],
  ["Área", "Área"],
]

let n = 0
for (const f of walk(path.join(__dirname, ".."))) {
  let t = fs.readFileSync(f, "utf8")
  if (!/Ã|â€|â”|·/.test(t)) continue
  const o = t
  for (const [a, b] of PHRASES) t = t.split(a).join(b)
  for (const [a, b] of MAP) t = t.split(a).join(b)
  if (t !== o) {
    fs.writeFileSync(f, t, "utf8")
    n++
    console.log("fixed", path.relative(path.join(__dirname, ".."), f))
  } else {
    console.log("still", path.relative(path.join(__dirname, ".."), f))
  }
}
console.log("TOTAL", n)
