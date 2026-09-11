/**
 * BACKFILL DE 6 MESES DA CARTEIRA — rota administrativa fatiada.
 *
 * GET  ?dry=1                → plano: termos, consultas, fases (não busca nada)
 * GET  ?aplicar=1            → executa uma fatia e devolve nextCursor
 *      &cursor=<base64url>   → continua de onde parou
 *      &meses=6              → janela (1..12)
 *      &entities=1           → inclui entidades ativas do funil além dos monitores
 *      &maxFetches=18        → consultas por fatia (1..40)
 *
 * Auth: Bearer CRON_SECRET ou OPS_TASK_SECRET (padrão das rotas admin).
 * Idempotente: re-rodar não duplica (dedup_hash). O loop completo está em
 * scripts/backfill-6m.cjs — roda as fatias até done e dispara análise +
 * materialização com janela de 185 dias no fim.
 */
import { NextResponse } from "next/server"
import { timingSafeEqual } from "node:crypto"
import {
  runBackfillSlice,
  montarTermos,
  montarPlano,
  CURSOR_INICIAL,
  type BackfillCursor,
} from "@/lib/ingest/backfill"
import { resolveOrganization } from "@/lib/clipping-intel/reconcile"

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

function decodeCursor(raw: string | null): BackfillCursor | undefined {
  if (!raw) return undefined
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as BackfillCursor
    if (parsed && (parsed.phase === "wp" || parsed.phase === "gnews")) return parsed
  } catch {
    /* cursor inválido → recomeça */
  }
  return undefined
}

function encodeCursor(c: BackfillCursor | null): string | null {
  return c ? Buffer.from(JSON.stringify(c)).toString("base64url") : null
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }
  const url = new URL(req.url)
  const meses = Math.min(Math.max(Number(url.searchParams.get("meses") ?? "6") || 6, 1), 12)
  const incluirEntidades = url.searchParams.get("entities") !== "0"

  // ── Dry-run: mostra o plano sem buscar nada ──
  if (url.searchParams.get("aplicar") !== "1") {
    const { org } = await resolveOrganization(null)
    if (!org) return NextResponse.json({ error: "organização não resolvida" }, { status: 500 })
    const termos = await montarTermos(org.id, incluirEntidades)
    const jobs = montarPlano(termos, meses)
    const porPassada: Record<string, number> = {}
    for (const j of jobs) porPassada[`P${j.passada}`] = (porPassada[`P${j.passada}`] ?? 0) + 1
    return NextResponse.json({
      dryRun: true,
      meses,
      incluirEntidades,
      termos: termos.map((t) => ({ origem: t.origem, nome: t.nome, termo: t.termo })),
      totalTermos: termos.length,
      totalConsultasGnews: jobs.length,
      porPassada,
      fasesWp: ["portal-making-of", "vipsocial", "deolhonailha", "informe-floripa"],
      comoAplicar: "GET ?aplicar=1 em loop até done=true — use scripts/backfill-6m.cjs",
    })
  }

  // ── Fatia real ──
  const slice = await runBackfillSlice({
    cursor: decodeCursor(url.searchParams.get("cursor")) ?? { ...CURSOR_INICIAL },
    meses,
    incluirEntidades,
    maxFetches: Math.min(
      Math.max(Number(url.searchParams.get("maxFetches") ?? "18") || 18, 1),
      40,
    ),
  })
  return NextResponse.json({
    done: slice.done,
    fase: slice.fase,
    fetches: slice.fetches,
    encontrados: slice.encontrados,
    inseridos: slice.inseridos,
    totalJobsGnews: slice.totalJobsGnews,
    avisos: slice.avisos,
    nextCursor: encodeCursor(slice.nextCursor),
  })
}
