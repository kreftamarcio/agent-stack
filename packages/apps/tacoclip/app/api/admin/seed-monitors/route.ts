/**
 * Admin — cria os monitores dos 7 clientes do site sem cobertura, e
 * materializa clipping_items em seguida.
 *
 * GET  /api/admin/seed-monitors                  → dry-run (mostra o que existe/falta, nada gravado)
 * GET  /api/admin/seed-monitors?aplicar=confirmar → cria os monitores que faltam
 *                                                   + materializa clippings varrendo
 *                                                     a tabela inteira (full scan)
 *
 * Mesmo padrão de /api/admin/taco-os e /api/admin/telegram-test: GET com
 * efeito colateral, restrito à string literal "confirmar" na barra de
 * endereços — é o único caminho que funcionou na prática hoje para operações
 * administrativas pontuais.
 *
 * Idempotente: rodar duas vezes não duplica monitor nem duplica clipping
 * (clipping_items tem unique(organization_id, monitor_id, url) e o insert
 * usa onConflictDoNothing).
 */
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { requireOrg } from "@/lib/org/session"
import { isOpsAuthorized } from "@/lib/auth/ops"
import {
  MONITOR_SEEDS_CLIENTES_SEM_COBERTURA,
  ensureClientMonitors,
} from "@/lib/clipping-intel/monitor-seeds"
import { materializeClippingsFullScan } from "@/lib/communication/materialize"
import { db } from "@/lib/db"
import { clippingMonitors } from "@/lib/db/schema"
import { and, eq, sql } from "drizzle-orm"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 60

async function isAuthorized(req: Request): Promise<boolean> {
  if (isOpsAuthorized(req)) return true
  const session = await auth.api.getSession({ headers: await headers() })
  return Boolean(session?.user)
}

/** Dry-run: para cada seed, diz se já existe monitor com esse nome na org. */
async function statusReport(organizationId: string) {
  const rows = await Promise.all(
    MONITOR_SEEDS_CLIENTES_SEM_COBERTURA.map(async (seed) => {
      const [existing] = await db
        .select({ id: clippingMonitors.id, booleanQuery: clippingMonitors.booleanQuery })
        .from(clippingMonitors)
        .where(
          and(
            eq(clippingMonitors.organizationId, organizationId),
            sql`lower(${clippingMonitors.name}) = lower(${seed.name})`,
          ),
        )
        .limit(1)
      return {
        name: seed.name,
        exists: Boolean(existing),
        booleanQueryProposta: seed.booleanQuery,
        booleanQueryAtual: existing?.booleanQuery ?? null,
      }
    }),
  )
  const faltando = rows.filter((r) => !r.exists).length
  return {
    ok: true,
    total: rows.length,
    faltando,
    monitores: rows,
    hint:
      faltando > 0
        ? "Rode GET ?aplicar=confirmar para criar os que faltam e materializar clipping_items."
        : "Todos os 7 monitores já existem.",
  }
}

export async function GET(req: Request) {
  if (!(await isAuthorized(req))) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const ctx = await requireOrg()
  const url = new URL(req.url)

  if (url.searchParams.get("aplicar") === "confirmar") {
    const criados = await ensureClientMonitors(ctx.organizationId, ctx.userId)
    // Materializa na hora — sem isso os monitores ficam criados mas "mudos"
    // até o próximo ciclo (não há garantia de cron ativo hoje).
    //
    // Usa materializeClippingsFullScan (lib/communication/materialize.ts), que
    // filtra por termo NO BANCO e varre os 50 mil artigos. A versão anterior
    // (materializeMonitorClippings, com limit global) só olhava os 1.000 mais
    // recentes = 2,3h de coleta, e foi por isso que a execução de 30/07
    // devolveu matched:0 com 7 monitores válidos.
    const materializacao = await materializeClippingsFullScan({
      organizationId: ctx.organizationId,
      maxPerMonitor: 500,
      sinceDays: 365,
    })
    return Response.json({
      ok: true,
      via: "GET?aplicar=confirmar",
      monitores: criados,
      materializacao,
      status: await statusReport(ctx.organizationId),
    })
  }

  try {
    return Response.json(await statusReport(ctx.organizationId))
  } catch (e) {
    return Response.json(
      { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "erro" },
      { status: 500 },
    )
  }
}
