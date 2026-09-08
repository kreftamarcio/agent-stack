/**
 * CRON DIÁRIO DO PIPELINE — fecha o buraco entre coleta e clipagem.
 *
 * Antes deste arquivo: o cron das 9h UTC (/api/ingest) coletava artigos, mas
 * a ANÁLISE rodava "em chunks no client" (comentário em lib/ingest/analyze.ts)
 * e a MATERIALIZAÇÃO só rodava por rota admin manual. Resultado: o dado
 * entrava sozinho, mas clipping novo NÃO nascia sozinho — foi assim que o
 * matched:0 de 30/07 passou despercebido até alguém olhar.
 *
 * Este cron roda 1h depois do ingest e executa os dois estágios que faltavam:
 *   1) analyzePendingArticles(45) — funil determinístico + LLM/heurística;
 *      popula taco_article_matches (carteira) e article_analysis
 *   2) materializeClippingsFullScan (sinceDays=30) — popula clipping_items
 *      dos monitores ativos (janela de 30d: o delta diário + margem de
 *      recuperação; o backfill de 365d já foi feito pela rota admin)
 *
 * Falha de um estágio NÃO derruba o outro (erros isolados por try/catch e
 * reportados na resposta). Teto de 60s do Hobby respeitado: 45 artigos =
 * 3 lotes de LLM (~15s) + full-scan com janela curta.
 *
 * AUTH: Bearer CRON_SECRET ou OPS_TASK_SECRET — mesmo padrão das rotas
 * admin (README). A Vercel injeta "Authorization: Bearer $CRON_SECRET"
 * automaticamente nas invocações de cron quando a env existe.
 * Comparação com timingSafeEqual (comprimento checado antes).
 */
import { NextResponse } from "next/server"
import { timingSafeEqual } from "node:crypto"

export const maxDuration = 60
export const dynamic = "force-dynamic"

function authorized(req: Request): boolean {
  const header = req.headers.get("authorization") ?? ""
  for (const secret of [process.env.CRON_SECRET, process.env.OPS_TASK_SECRET]) {
    if (!secret) continue
    const expected = Buffer.from(`Bearer ${secret}`)
    const got = Buffer.from(header)
    if (got.length === expected.length && timingSafeEqual(got, expected)) return true
  }
  return false
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }

  const url = new URL(req.url)
  // ?analyze=0 pula a análise; ?sinceDays=N ajusta a janela da materialização
  const analyzeMax = Math.min(
    Math.max(Number(url.searchParams.get("analyze") ?? "45") || 0, 0),
    90,
  )
  const sinceDays = Math.min(
    Math.max(Number(url.searchParams.get("sinceDays") ?? "30") || 30, 1),
    365,
  )

  const started = Date.now()
  const out: Record<string, unknown> = { ok: true, startedAt: new Date(started).toISOString() }

  // 1) Análise pendente — popula taco_article_matches via funil + LLM/local
  if (analyzeMax > 0) {
    try {
      const { analyzePendingArticles } = await import("@/lib/ingest/analyze")
      out.analyze = await analyzePendingArticles(analyzeMax)
    } catch (e) {
      out.ok = false
      out.analyze = { error: e instanceof Error ? e.message.slice(0, 200) : String(e) }
    }
  } else {
    out.analyze = { skipped: true }
  }

  // 2) Materialização full-scan — popula clipping_items dos monitores
  try {
    const { resolveOrganization } = await import("@/lib/clipping-intel/reconcile")
    const { materializeClippingsFullScan } = await import("@/lib/communication/materialize")
    const { org } = await resolveOrganization(null)
    if (!org) throw new Error("organização não resolvida")
    out.materialize = await materializeClippingsFullScan({
      organizationId: org.id,
      sinceDays,
    })
  } catch (e) {
    out.ok = false
    out.materialize = { error: e instanceof Error ? e.message.slice(0, 200) : String(e) }
  }

  out.tookMs = Date.now() - started
  return NextResponse.json(out)
}
