import { analyzePendingArticles } from "@/lib/ingest/analyze"

// Função de análise separada: processa o backlog pending_analysis via Groq
// sem precisar coletar fontes. Útil para limpar fila acumulada.
// Hobby plan: máximo 60s. Com maxArticles=60 (6 lotes × 10) e max 700 tokens/lote,
// fica dentro da janela de 60s na maioria dos casos.
export const maxDuration = 60

function auth(request: Request): boolean {
  const secret = process.env.CRON_SECRET
  const header = request.headers.get("authorization")
  return !!secret && header === `Bearer ${secret}`
}

export async function POST(request: Request) {
  if (!auth(request)) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }
  const url = new URL(request.url)
  // Hobby 60s: default 45; teto 90 por invocação
  const max = Math.min(parseInt(url.searchParams.get("max") ?? "45", 10), 90)
  const result = await analyzePendingArticles(max)
  return Response.json(result)
}

export async function GET(request: Request) {
  return POST(request)
}
