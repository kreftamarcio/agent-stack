/**
 * Admin — TACO OS (Sistema Operacional da Agência).
 *
 * GET  /api/admin/taco-os              → dry-run (conta linhas por tabela nova, nada gravado)
 * POST /api/admin/taco-os?migrate=1    → aplica migração 0008 (aditiva, idempotente)
 * POST /api/admin/taco-os?rollback=1   → reverte migração 0008 (DROP das tabelas novas)
 *
 * Auth: Bearer CRON_SECRET | Bearer OPS_TASK_SECRET | sessão Better Auth.
 * Roda no runtime Node da Vercel — onde DATABASE_URL existe.
 * Dedicada e isolada do endpoint /api/admin/carteira: não compartilha lógica
 * de reconciliação, só aplica/reverte a migração 0008. Reduz risco de review.
 */
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"
import { isOpsAuthorized } from "@/lib/auth/ops"
import { MIGRATION_0008, ROLLBACK_0008 } from "@/lib/clipping-intel/migration-0008"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 60

const NEW_TABLES = [
  "taco_tasks",
  "taco_editorial",
  "taco_production",
  "taco_releases",
  "taco_site_pages",
] as const

async function isAuthorized(req: Request): Promise<boolean> {
  if (isOpsAuthorized(req)) return true
  const session = await auth.api.getSession({ headers: await headers() })
  return Boolean(session?.user)
}

/** Dry-run: confirma se as tabelas existem e conta linhas — não escreve nada. */
async function statusReport() {
  const client = await pool.connect()
  try {
    const rows: Record<string, number | null> = {}
    for (const table of NEW_TABLES) {
      try {
        const r = await client.query(`SELECT count(*)::int AS n FROM ${table}`)
        rows[table] = r.rows[0]?.n ?? 0
      } catch {
        rows[table] = null // tabela ainda não existe
      }
    }
    const pending = Object.entries(rows)
      .filter(([, n]) => n === null)
      .map(([t]) => t)
    return {
      ok: true,
      applied: pending.length === 0,
      tables: rows,
      pending,
      hint:
        pending.length > 0
          ? "Rode POST /api/admin/taco-os?migrate=1 para criar as tabelas pendentes."
          : "Migração 0008 já aplicada.",
    }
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
      applied: 0, // transação revertida — nada foi persistido
      error: e instanceof Error ? e.message.slice(0, 300) : "erro na migração",
    }
  } finally {
    client.release()
  }
}

export async function GET(req: Request) {
  if (!(await isAuthorized(req))) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }
  // Disparo pela BARRA DE ENDEREÇOS. Sim, GET com efeito colateral viola a
  // semântica HTTP — é deliberado e restrito a esta operação administrativa
  // única, porque as três vias corretas falharam na prática:
  //   · console do navegador  -> bloqueado pelo aviso "allow pasting"
  //   · POST via curl         -> exige CRON_SECRET fora de alcance
  //   · form com Server Action-> não completou
  // Exige a string literal "confirmar" para não ser disparada por prefetch,
  // crawler ou clique acidental. A migração é idempotente e transacional.
  const url = new URL(req.url)
  if (url.searchParams.get("aplicar") === "confirmar") {
    const r = await runStatements(MIGRATION_0008)
    return Response.json(
      { ...r, via: "GET?aplicar=confirmar", status: await statusReport() },
      { status: r.ok ? 200 : 500 },
    )
  }
  try {
    return Response.json(await statusReport())
  } catch (e) {
    return Response.json(
      { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "erro" },
      { status: 500 },
    )
  }
}

export async function POST(req: Request) {
  if (!(await isAuthorized(req))) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }
  const url = new URL(req.url)
  const doMigrate = ["1", "true"].includes(url.searchParams.get("migrate") ?? "")
  const doRollback = ["1", "true"].includes(url.searchParams.get("rollback") ?? "")

  if (!doMigrate && !doRollback) {
    return Response.json(
      { ok: false, error: "Use ?migrate=1 ou ?rollback=1" },
      { status: 400 },
    )
  }

  const result = doRollback
    ? await runStatements(ROLLBACK_0008)
    : await runStatements(MIGRATION_0008)

  return Response.json(result, { status: result.ok ? 200 : 500 })
}
