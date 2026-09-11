/**
 * Fix UTF-8 mojibake (e.g. "métricas" → "métricas") caused by wrong PowerShell encoding.
 */
const fs = require("fs")
const path = require("path")

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      e.name === "node_modules" ||
      e.name === ".next" ||
      e.name === ".vercel" ||
      e.name === ".git"
    )
      continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (/\.(tsx|ts|css|md|json|cjs|js|mjs)$/.test(e.name)) out.push(p)
  }
  return out
}

function hasMojibake(s) {
  return /Ã.|â€|·| |ç|ã|é|í|ó|ú|á|ô|ê|É|→/.test(s)
}

function fixLatin1Misread(s) {
  try {
    const fixed = Buffer.from(s, "latin1").toString("utf8")
    if (fixed.includes("\uFFFD")) return null
    const badBefore = (s.match(/Ã/g) || []).length
    const badAfter = (fixed.match(/Ã/g) || []).length
    if (badAfter < badBefore) return fixed
  } catch {
    /* ignore */
  }
  return null
}

const MAP = [
  ["ã", "ã"],
  ["á", "á"],
  ["à", "à"],
  ["â", "â"],
  ["é", "é"],
  ["è", "è"],
  ["ê", "ê"],
  ["í", "í"],
  ["ì", "ì"],
  ["î", "î"],
  ["ó", "ó"],
  ["ò", "ò"],
  ["ô", "ô"],
  ["ö", "ö"],
  ["ú", "ú"],
  ["ù", "ù"],
  ["û", "û"],
  ["ü", "ü"],
  ["ç", "ç"],
  ["ñ", "ñ"],
  ["É", "É"],
  ["Ç", "Ç"],
  ["Ã", "Ã"],
  ["·", "·"],
  [" ", " "],
  ["—", "—"],
  ["–", "–"],
  ["…", "…"],
  ["'", "'"],
  ["'", "'"],
  [""", '"'],
  ["â€\u009d", '"'],
  ["→", "→"],
  ["→", "→"],
  ["ão", "ão"],
  ["ção", "ção"],
  ["não", "não"],
  ["você", "você"],
  ["único", "único"],
  ["agência", "agência"],
  ["métricas", "métricas"],
  ["confiança", "confiança"],
  ["menções", "menções"],
  ["análise", "análise"],
  ["Analisadas", "Analisadas"],
]

function fixMap(s) {
  let out = s
  for (const [a, b] of MAP) out = out.split(a).join(b)
  return out
}

const root = path.join(__dirname, "..")
let count = 0
for (const file of walk(root)) {
  let text = fs.readFileSync(file, "utf8")
  if (!hasMojibake(text)) continue

  let next = fixLatin1Misread(text) || text
  next = fixMap(next)
  // second latin1 pass if residual
  if (hasMojibake(next)) {
    const again = fixLatin1Misread(next)
    if (again) next = fixMap(again)
  }

  if (next !== text) {
    fs.writeFileSync(file, next, "utf8")
    count++
    console.log("fixed", path.relative(root, file))
  } else {
    console.log("still bad", path.relative(root, file))
  }
}
console.log("TOTAL", count)
