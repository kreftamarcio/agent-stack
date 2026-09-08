/**
 * Admin — índices de performance em `articles` (migração 0009).
 *
 * GET  /api/admin/indices                    → dry-run: mostra quais índices
 *                                              existem, o tamanho da tabela e
 *                                              o plano de execução ANTES/DEPOIS
 * GET  /api/admin/indices?aplicar=confirmar   → cria os índices que faltam
 * GET  /api/admin/indices?rollback=confirmar  → remove os índices da 0009
 *
 * Mesmo padrão de auth e de disparo pela barra de endereços das outras rotas
 * admin — a única via que funcionou na prática para operação pontual.
 *
 * O dry-run roda EXPLAIN de verdade nas duas consultas mais custosas, para
 * você ver o Seq Scan atual com os próprios olhos antes de aplicar, e o
 * Index Scan depois. Sem isso eu estaria pedindo que confiasse na minha
 * palavra sobre o ganho.
 */
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"
import { isOpsAuthorized } from "@/lib/auth/ops"
import {
  MIGRATION_0009,
  ROLLBACK_0009,
  INDICES_0009,
} from "@/lib/clipping-intel/migration-0009"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 60

async function isAuthorized(req: Request): Promise<boolean> {
  if (isOpsAuthorized(req)) return true
  const session = await auth.api.getSession({ headers: await headers() })
  return Boolean(session?.user)
}

/** Índices que existem HOJE em `articles`, direto do catálogo do Postgres. */
async function estadoAtual() {
  const client = await pool.connect()
  try {
    const idx = await client.query<{ indexname: string; indexdef: string }>(
      `SELECT indexname, indexdef FROM pg_indexes
       WHERE tablename = 'articles' ORDER BY indexname`,
    )
    const cnt = await client.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM articles`,
    )
    const tam = await client.query<{ total: string; indices: string }>(
      `SELECT pg_size_pretty(pg_total_relation_size('articles')) AS total,
              pg_size_pretty(pg_indexes_size('articles')) AS indices`,
    )
    const existentes = idx.rows.map((r) => r.indexname)
    return {
      linhas: cnt.rows[0]?.n ?? 0,
      tamanhoTotal: tam.rows[0]?.total ?? "?",
      tamanhoIndices: tam.rows[0]?.indices ?? "?",
      indicesExistentes: idx.rows,
      da0009Presentes: INDICES_0009.filter((n) => existentes.includes(n)),
      da0009Faltando: INDICES_0009.filter((n) => !existentes.includes(n)),
    }
  } finally {
    client.release()
  }
}

/**
 * EXPLAIN real das duas consultas mais custosas mapeadas na auditoria.
 * Não é estimativa minha — é o planner do Postgres dizendo o que faz.
 */
async function planos() {
  const client = await pool.connect()
  try {
    const out: Record<string, string> = {}
    const alvos: [string, string][] = [
      [
        "feed_ordena_por_recencia",
        `SELECT id FROM articles
         ORDER BY coalesce(published_at, created_at) DESC LIMIT 50`,
      ],
      [
        "fila_ia_pendentes",
        `SELECT id FROM articles
         WHERE analysis_status = 'pending_analysis'
         ORDER BY created_at DESC LIMIT 50`,
      ],
      [
        "contador_por_fonte_roda_289x_por_ciclo",
        `SELECT count(*)::int FROM articles WHERE source_id = 1`,
      ],
    ]
    for (const [nome, sql] of alvos) {
      try {
        const r = await client.query<{ "QUERY PLAN": string }>(`EXPLAIN ${sql}`)
        out[nome] = r.rows.map((x) => x["QUERY PLAN"]).join(" | ")
      } catch (e) {
        out[nome] = `EXPLAIN falhou: ${e instanceof Error ? e.message.slice(0, 120) : "?"}`
      }
    }
    return out
  } finally {
    client.release()
  }
}

async function runStatements(statements: readonly string[]) {
  let applied = 0
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    for (const stmt of statements) {
      await client.query(stmt)
      applied++
    }
    await client.query("COMMIT")
    return { ok: true, applied }
  } catch (e) {
    await client.query("ROLLBACK")
    return {
      ok: false,
      applied: 0, // transação revertida — nada persistido
      error: e instanceof Error ? e.message.slice(0, 300) : "erro na migração",
      falhouNoStatement: applied + 1,
    }
  } finally {
    client.release()
  }
}

export async function GET(req: Request) {
  if (!(await isAuthorized(req))) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const url = new URL(req.url)

  try {
    if (url.searchParams.get("rollback") === "confirmar") {
      const antes = await estadoAtual()
      const r = await runStatements(ROLLBACK_0009)
      return Response.json(
        { ...r, via: "GET?rollback=confirmar", antes, depois: await estadoAtual() },
        { status: r.ok ? 200 : 500 },
      )
    }

    if (url.searchParams.get("aplicar") === "confirmar") {
      const antes = await estadoAtual()
      const planoAntes = await planos()
      const t0 = Date.now()
      const r = await runStatements(MIGRATION_0009)
      const ms = Date.now() - t0
      return Response.json(
        {
          ...r,
          via: "GET?aplicar=confirmar",
          duracaoMs: ms,
          antes: { indices: antes.da0009Presentes, plano: planoAntes },
          depois: {
            estado: await estadoAtual(),
            plano: await planos(),
          },
          comoLer:
            "Compare antes.plano com depois.plano: 'Seq Scan' deve virar 'Index Scan' ou 'Index Only Scan'.",
        },
        { status: r.ok ? 200 : 500 },
      )
    }

    const estado = await estadoAtual()
    return Response.json({
      ok: true,
      ...estado,
      planoAtual: await planos(),
      hint:
        estado.da0009Faltando.length > 0
          ? `${estado.da0009Faltando.length} índice(s) faltando. Rode GET ?aplicar=confirmar para criar.`
          : "Todos os índices da 0009 já existem.",
      comoLerPlano:
        "'Seq Scan' = varredura completa das linhas (lento). 'Index Scan' = usa índice.",
    })
  } catch (e) {
    return Response.json(
      { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "erro" },
      { status: 500 },
    )
  }
}
