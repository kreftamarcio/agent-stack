import { runIngest } from "@/lib/ingest/run"
import { requeueRecentAnalyzed, requeueTacoMonitorArticles, analyzePendingArticles } from "@/lib/ingest/analyze"
import { isOpsAuthorized } from "@/lib/auth/ops"

// Hobby plan: máximo 60s por função. O ingest roda em batches via query param
// ?batch=N (0-indexed) para processar todas as fontes ao longo do dia.
export const maxDuration = 60

// Aceita Bearer CRON_SECRET (cron Vercel/externo) OU OPS_TASK_SECRET (operação
// administrativa) — mesmo helper compartilhado por /api/health e /api/admin/*.
function auth(request: Request): boolean {
  return isOpsAuthorized(request)
}

// POST /api/ingest — chamado pelo cron do Vercel (1x/dia, Hobby) e por
// cron externo gratuito (cron-job.org) com Authorization: Bearer CRON_SECRET.
// Query params: ?batch=N&batchSize=M (opcional, para Hobby plan 60s limit).
export async function POST(request: Request) {
  if (!auth(request)) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }
  const url = new URL(request.url)

  // Modo diagnóstico/qualidade: reprocessa com LLM os N últimos analisados
  // (ex.: após corrigir o modo json). Não roda ingestão de fontes.
  const reanalyze = parseInt(url.searchParams.get("reanalyze") ?? "0", 10)
  if (reanalyze > 0) {
    const requeued = await requeueRecentAnalyzed(reanalyze)
    const ai = await analyzePendingArticles(Math.min(reanalyze, 50))
    return Response.json({ mode: "reanalyze", requeued, ai })
  }

  // Clipagem da carteira: reprocessa os N artigos dos MONITORES TACO pelo
  // funil (popula taco_article_matches). ?reanalyze_taco=N
  const reanalyzeTaco = parseInt(url.searchParams.get("reanalyze_taco") ?? "0", 10)
  if (reanalyzeTaco > 0) {
    const requeued = await requeueTacoMonitorArticles(reanalyzeTaco)
    const ai = await analyzePendingArticles(Math.min(reanalyzeTaco, 50))
    return Response.json({ mode: "reanalyze_taco", requeued, ai })
  }

  const batch     = parseInt(url.searchParams.get("batch") ?? "0", 10)
  const batchSize = parseInt(url.searchParams.get("batchSize") ?? "0", 10)
  const result = await runIngest(batchSize > 0 ? { batch, batchSize } : undefined)
  return Response.json(result)
}

// O cron nativo do Vercel usa GET com o mesmo header Authorization.
export async function GET(request: Request) {
  return POST(request)
}
