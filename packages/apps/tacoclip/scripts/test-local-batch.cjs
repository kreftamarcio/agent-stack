/**
 * Testa fallback local na fila (sem LLM).
 * node scripts/test-local-batch.cjs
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
    )
      v = v.slice(1, -1)
    process.env[k] = v
  }
}
loadEnv(".env.local")

const POS =
  /\b(crescimento|vit[oó]ria|avan[cç]o|sucesso|positivo|aprovad|record|inaugur|melhor|celebra|conquista|expans[aã]o)\b/i
const NEG =
  /\b(crise|morte|assassin|trag[eé]dia|acusa|corrup|den[uú]ncia|queda|preju[ií]zo|fal[eê]ncia|desastre|protesto|viol[eê]ncia|pris[aã]o)\b/i

;(async () => {
  const { Client } = require("pg")
  const c = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  })
  await c.connect()

  const pending = await c.query(
    `select id, title, snippet from articles
     where analysis_status = 'pending_analysis'
     order by created_at desc limit 30`,
  )

  console.log("pending_sample", pending.rows.length)
  let pos = 0,
    neg = 0,
    neu = 0
  for (const a of pending.rows) {
    const text = `${a.title || ""} ${a.snippet || ""}`
    if (POS.test(text) && !NEG.test(text)) pos++
    else if (NEG.test(text) && !POS.test(text)) neg++
    else neu++
  }
  console.log("heuristic", { pos, neg, neu })

  // Process 15 with local insert
  const batch = pending.rows.slice(0, 15)
  let ok = 0
  for (const a of batch) {
    const text = `${a.title || ""} ${a.snippet || ""}`
    let sentiment = "neutro"
    let score = 0
    if (POS.test(text) && !NEG.test(text)) {
      sentiment = "positivo"
      score = 0.45
    } else if (NEG.test(text) && !POS.test(text)) {
      sentiment = "negativo"
      score = -0.45
    }
    const summary = (a.snippet || a.title || "Sem resumo")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 130)
    try {
      await c.query(
        `insert into article_analysis
         (article_id, sentiment, sentiment_score, summary, category, people, organizations, cities, cross_citations, relevance)
         values ($1,$2,$3,$4,$5,'[]'::jsonb,'[]'::jsonb,'[]'::jsonb,'[]'::jsonb,$6)
         on conflict (article_id) do nothing`,
        [a.id, sentiment, score, summary, "economia", 5],
      )
      await c.query(
        `update articles set analysis_status = 'analyzed' where id = $1`,
        [a.id],
      )
      ok++
    } catch (e) {
      console.log("row fail", a.id, e.message.slice(0, 80))
    }
  }

  const stats = await c.query(`
    select analysis_status, count(*)::int n from articles group by 1 order by 2 desc
  `)
  console.log("processed", ok)
  console.log("status", stats.rows)
  await c.end()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
