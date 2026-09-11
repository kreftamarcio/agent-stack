#!/usr/bin/env node
/**
 * BACKFILL DE 6 MESES — executor completo (roda na SUA máquina).
 *
 * Uso:
 *   CRON_SECRET=xxx node scripts/backfill-6m.cjs https://tacoclip1.vercel.app
 *
 * O que faz, nesta ordem:
 *   1. Dry-run: imprime o plano (termos da carteira + consultas por passada)
 *   2. Loop de fatias do backfill até done=true (WP → GNews P1..P5)
 *   3. Loop de análise (funil + LLM) até zerar a fila
 *   4. Materialização final com janela de 185 dias (cobre os 6 meses)
 *   5. Imprime o placar por cliente (porMonitor)
 *
 * Interrompível: se cair no meio, rode de novo — é idempotente (dedup por
 * hash) e o backfill recomeça leve (consultas já feitas não duplicam nada).
 */
const BASE = process.argv[2] || "https://tacoclip1.vercel.app"
const SECRET = process.env.CRON_SECRET || process.env.OPS_TASK_SECRET
if (!SECRET) {
  console.error("Defina CRON_SECRET (ou OPS_TASK_SECRET) no ambiente.")
  process.exit(1)
}
const HEADERS = { authorization: `Bearer ${SECRET}` }

async function getJson(path) {
  const res = await fetch(`${BASE}${path}`, { headers: HEADERS })
  const body = await res.text()
  if (!res.ok) throw new Error(`${res.status} ${path} :: ${body.slice(0, 300)}`)
  return JSON.parse(body)
}

async function main() {
  console.log(`# TacoClip — backfill 6 meses em ${BASE}\n`)

  // 1) Plano
  const plano = await getJson("/api/admin/backfill?dry=1")
  console.log(`Termos da carteira: ${plano.totalTermos}`)
  for (const t of plano.termos) console.log(`  - [${t.origem}] ${t.nome} → "${t.termo}"`)
  console.log(`Consultas GNews planejadas: ${plano.totalConsultasGnews}`, plano.porPassada)
  console.log(`Fase WP (arquivo completo): ${plano.fasesWp.join(", ")}\n`)

  // 2) Backfill em fatias
  let cursor = null
  let fatia = 0
  let totInseridos = 0
  let totEncontrados = 0
  for (;;) {
    fatia++
    const qs = cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""
    const r = await getJson(`/api/admin/backfill?aplicar=1${qs}`)
    totInseridos += r.inseridos
    totEncontrados += r.encontrados
    console.log(
      `fatia ${String(fatia).padStart(3)} [${r.fase}] fetches=${r.fetches} achados=${r.encontrados} novos=${r.inseridos}` +
        (r.avisos.length ? ` avisos=${r.avisos.length}` : ""),
    )
    for (const a of r.avisos) console.log(`      ! ${a}`)
    if (r.done) break
    cursor = r.nextCursor
    if (fatia > 200) {
      console.error("Mais de 200 fatias — abortando por segurança. Rode de novo para continuar.")
      break
    }
  }
  console.log(`\nBackfill: ${totEncontrados} achados, ${totInseridos} artigos NOVOS no banco.\n`)

  // 3) Análise até zerar (materialização barata de 1 dia durante o loop).
  // ERRO CORRIGIDO NA AUDITORIA DE 31/07: cap de 60 loops (5.400 artigos)
  // podia parar ANTES de zerar a fila num backfill grande — e a clipagem
  // sairia parcial sem ninguém avisar. Cap agora é 150 (13.500) e, se ainda
  // sobrar fila, o aviso é explícito em vez de silêncio.
  let restanteFinal = 0
  for (let i = 1; i <= 150; i++) {
    const r = await getJson("/api/cron/pipeline?analyze=90&sinceDays=1")
    const a = r.analyze || {}
    restanteFinal = Number(a.remaining ?? 0)
    console.log(
      `análise ${String(i).padStart(3)}: analisados=${a.analyzed ?? "?"} falhas=${a.failed ?? "?"} restam=${a.remaining ?? "?"} modelo=${a.model ?? "?"}`,
    )
    if (a.model === "local-heuristic") {
      console.log("      ! GROQ_API_KEY ausente/fora — análise em heurística local (qualidade menor)")
    }
    if (a.error) console.log(`      ! erro na análise: ${JSON.stringify(a.error).slice(0, 160)}`)
    if (!a.remaining || a.remaining <= 0) break
  }
  if (restanteFinal > 0) {
    console.log(
      `\n!! FILA NÃO ZEROU: restam ${restanteFinal} artigos por analisar. RODE O SCRIPT DE NOVO — ele continua de onde parou (idempotente).`,
    )
  }

  // 4) Materialização final — 185 dias cobre a janela inteira do backfill
  console.log("\nMaterializando clippings (janela 185 dias)…")
  const fin = await getJson("/api/cron/pipeline?analyze=0&sinceDays=185")
  const m = fin.materialize || {}
  console.log(
    `monitores=${m.monitors} candidatos=${m.candidatos} confirmados=${m.matched} inseridos=${m.inserted}\n`,
  )
  // 5) Placar por cliente
  for (const pm of m.porMonitor || []) {
    console.log(
      `  ${pm.nome.padEnd(40)} candidatos=${String(pm.candidatos).padStart(4)} confirmados=${String(pm.confirmados).padStart(4)} novos=${String(pm.inseridos).padStart(4)}${pm.aviso ? "  ! " + pm.aviso : ""}`,
    )
  }
  console.log("\nFeito. Abra /comunicacao para ver a clipagem retroativa por cliente.")
}

main().catch((e) => {
  console.error(`\nERRO: ${e.message}`)
  process.exit(1)
})
