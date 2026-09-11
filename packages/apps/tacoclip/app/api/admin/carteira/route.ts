/**
 * Admin — Conciliação da Carteira TACO (Módulo Mestre v2, Fases 2–3).
 *
 * GET  /api/admin/carteira            → dry-run (relatório, nada gravado)
 * POST /api/admin/carteira?migrate=1  → aplica migração aditiva 0006 (idempotente)
 * POST /api/admin/carteira?apply=1    → aplica a conciliação (aditiva, idempotente)
 * Params opcionais: ?org=<id|slug>
 *
 * Auth: Bearer CRON_SECRET | Bearer OPS_TASK_SECRET | sessão Better Auth.
 * Roda no runtime Node da Vercel — onde DATABASE_URL existe (write-only p/ fora).
 */
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"
import { isOpsAuthorized } from "@/lib/auth/ops"
import { MIGRATION_0006 } from "@/lib/clipping-intel/migration-0006"
import { MIGRATION_0007 } from "@/lib/clipping-intel/migration-0007"
import {
  reconcileCarteira,
  buildValidationReport,
  refreshGenericFlags,
} from "@/lib/clipping-intel/reconcile"
import {
  generateAndPersistMonitors,
  registerNewsSources,
} from "@/lib/clipping-intel/monitor"
import { enrichAnchors } from "@/lib/clipping-intel/enrich-anchors"
import { buildClippingReport } from "@/lib/clipping-intel/clipping-report"
import { revalidateMatches } from "@/lib/clipping-intel/funnel"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 60

async function isAuthorized(req: Request): Promise<boolean> {
  if (isOpsAuthorized(req)) return true
  const session = await auth.api.getSession({ headers: await headers() })
  return Boolean(session?.user)
}

async function runMigration(): Promise<{ ok: boolean; applied: number; error?: string }> {
  let applied = 0
  const client = await pool.connect()
  try {
    for (const stmt of [...MIGRATION_0006, ...MIGRATION_0007]) {
      await client.query(stmt)
      applied++
    }
    return { ok: true, applied }
  } catch (e) {
    return {
      ok: false,
      applied,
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
  const url = new URL(req.url)
  const wantReport = ["1", "true"].includes(url.searchParams.get("report") ?? "")
  const wantClipping = ["1", "true"].includes(url.searchParams.get("clipping") ?? "")
  const probeText = url.searchParams.get("funnel_probe")
  try {
    if (wantClipping) {
      // ZERO-WASTE §26: clipagem por cliente lendo os matches reais do funil
      const report = await buildClippingReport({
        organization: url.searchParams.get("org"),
        days: parseInt(url.searchParams.get("days") ?? "30", 10) || 30,
        perClient: parseInt(url.searchParams.get("per") ?? "10", 10) || 10,
      })
      return Response.json(report)
    }
    if (probeText) {
      // Prova determinística do funil (Módulo 3) sobre um texto dado.
      const { loadPortfolioIndex, decideArticle } = await import(
        "@/lib/clipping-intel/funnel"
      )
      const { entries, cacheStatus } = await loadPortfolioIndex(
        url.searchParams.get("org"),
      )
      const decision = decideArticle(
        {
          id: 0,
          title: probeText,
          snippet: url.searchParams.get("snippet"),
          domain: "probe.local",
          url: "https://probe.local",
          publishedAt: new Date(),
        },
        entries,
      )
      return Response.json({ ok: true, activeEntities: entries.length, cacheStatus, decision })
    }
    if (wantReport) {
      // Relatório de validação: lê o estado REAL persistido (não re-concilia).
      const report = await buildValidationReport({
        organization: url.searchParams.get("org"),
      })
      return Response.json(report)
    }
    const report = await reconcileCarteira({
      apply: false,
      organization: url.searchParams.get("org"),
    })
    return Response.json(report)
  } catch (e) {
    const msg = e instanceof Error ? e.message : "erro"
    // Tabelas ainda não migradas → instrução clara, sem stacktrace
    const needsMigration = /relation .* does not exist/i.test(msg)
    return Response.json(
      {
        ok: false,
        error: msg.slice(0, 300),
        hint: needsMigration
          ? "Tabelas de inteligência ausentes — rode POST /api/admin/carteira?migrate=1 primeiro."
          : undefined,
      },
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
  const doApply = ["1", "true"].includes(url.searchParams.get("apply") ?? "")
  const doRefreshFlags = ["1", "true"].includes(url.searchParams.get("refresh_flags") ?? "")
  const doMonitors = ["1", "true"].includes(url.searchParams.get("monitors") ?? "")
  const doRegisterSources = ["1", "true"].includes(url.searchParams.get("register_sources") ?? "")
  const maxPerClient = parseInt(url.searchParams.get("max") ?? "1", 10)

  const steps: Record<string, unknown> = {}

  if (doMigrate) {
    const mig = await runMigration()
    steps.migration = mig
    if (!mig.ok) return Response.json({ ok: false, steps }, { status: 500 })
  }

  if (doRefreshFlags) {
    try {
      steps.refreshFlags = await refreshGenericFlags({
        organization: url.searchParams.get("org"),
      })
    } catch (e) {
      steps.refreshFlags = {
        ok: false,
        error: e instanceof Error ? e.message.slice(0, 300) : "erro",
      }
      return Response.json({ ok: false, steps }, { status: 500 })
    }
  }

  if (doApply) {
    try {
      steps.reconcile = await reconcileCarteira({
        apply: true,
        organization: url.searchParams.get("org"),
        actor: "ops-endpoint",
      })
    } catch (e) {
      steps.reconcile = {
        ok: false,
        error: e instanceof Error ? e.message.slice(0, 300) : "erro",
      }
      return Response.json({ ok: false, steps }, { status: 500 })
    }
  }

  const doRevalidate = ["1", "true"].includes(url.searchParams.get("revalidate_matches") ?? "")
  if (doRevalidate) {
    try {
      steps.revalidateMatches = await revalidateMatches({
        organization: url.searchParams.get("org"),
        days: parseInt(url.searchParams.get("days") ?? "60", 10) || 60,
      })
    } catch (e) {
      steps.revalidateMatches = { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "erro" }
      return Response.json({ ok: false, steps }, { status: 500 })
    }
  }

  const doEnrichAnchors = ["1", "true"].includes(url.searchParams.get("enrich_anchors") ?? "")
  if (doEnrichAnchors) {
    try {
      steps.enrichAnchors = await enrichAnchors({ organization: url.searchParams.get("org") })
    } catch (e) {
      steps.enrichAnchors = { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "erro" }
      return Response.json({ ok: false, steps }, { status: 500 })
    }
  }

  if (doMonitors) {
    try {
      steps.monitors = await generateAndPersistMonitors({
        organization: url.searchParams.get("org"),
      })
    } catch (e) {
      steps.monitors = { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "erro" }
      return Response.json({ ok: false, steps }, { status: 500 })
    }
  }

  if (doRegisterSources) {
    try {
      const providerParam = url.searchParams.get("provider")
      steps.registerSources = await registerNewsSources({
        organization: url.searchParams.get("org"),
        maxPerClient: Number.isFinite(maxPerClient) ? maxPerClient : 1,
        provider: providerParam === "gdelt" ? "gdelt" : "google_news_query",
      })
    } catch (e) {
      steps.registerSources = { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "erro" }
      return Response.json({ ok: false, steps }, { status: 500 })
    }
  }

  if (!doMigrate && !doApply && !doRefreshFlags && !doMonitors && !doRegisterSources && !doEnrichAnchors && !doRevalidate) {
    return Response.json(
      {
        ok: false,
        error:
          "Nada a fazer — use ?migrate=1, ?apply=1, ?refresh_flags=1, ?monitors=1, ?register_sources=1&max=N (GET = dry-run; GET ?report=1 = relatório).",
      },
      { status: 400 },
    )
  }

  return Response.json({ ok: true, steps })
}
