/**
 * Orquestrador de ciclo de inteligência (+43%).
 *
 * Fluxo:
 *  health → icp_seed → (scout_local?) → pipeline verify/enrich/score/persist → report
 */

import { db } from "@/lib/db"
import { agentRuns } from "@/lib/db/schema"
import { logActivity } from "@/lib/db/activity"
import { processAndStoreBatch } from "@/lib/leads/store"
import type { RawLead } from "@/lib/leads/types"
import { runHealthGate } from "./runners/health-gate"
import { runIcpSeed } from "./runners/icp-seed"
import { runDriveSyncAgent } from "./runners/drive-sync"
import { runScoutLocal } from "./runners/scout-local"
import type {
  AgentCycleOptions,
  AgentCycleReport,
  AgentResult,
  PipelineStats,
} from "./types"

export async function runIntelligenceCycle(input: {
  organizationId: string
  userId: string
  options?: AgentCycleOptions
}): Promise<AgentCycleReport> {
  const cycleId = crypto.randomUUID()
  const startedAt = new Date()
  const phases: AgentResult[] = []
  const opts = input.options ?? {}

  // 1) Health gate
  const health = await runHealthGate()
  phases.push(health)
  if (!health.ok) {
    return finalize({
      cycleId,
      organizationId: input.organizationId,
      userId: input.userId,
      startedAt,
      phases,
      ok: false,
      summary: `Ciclo abortado no health gate: ${health.error}`,
    })
  }

  // 2) ICP seed (não bloqueia se falhar)
  const icp = await runIcpSeed()
  phases.push(icp)

  // 2b) Drive extract (protegido — só se pedido; nunca trava o ciclo)
  if (opts.driveSync) {
    const drive = await runDriveSyncAgent({
      organizationId: input.organizationId,
      userId: input.userId,
      extractText: opts.driveExtractText !== false,
      maxPages: opts.driveMaxPages ?? 25,
    })
    phases.push(drive)
  }

  // 3) Scout opcional
  let scoutLeads: RawLead[] = []
  if (opts.scout) {
    const scout = await runScoutLocal({
      hubId: opts.hubId ?? "floripa",
      query: opts.query,
      limit: opts.scoutLimit ?? 8,
    })
    phases.push(scout)
    if (scout.ok && scout.data.leads.length) {
      scoutLeads = scout.data.leads
    }
  }

  // 4) Montar leads do ciclo
  const manual: RawLead[] = (opts.leads ?? []).map((l) => ({
    name: l.name,
    title: l.title ?? "",
    company: l.company,
    industry: l.industry,
    email: l.email,
    phone: l.phone,
    website: l.website,
    linkedinUrl: l.linkedinUrl,
    source: l.source ?? "cycle-manual",
  }))

  const processScout = opts.processScout !== false
  const toProcess: RawLead[] = [
    ...manual,
    ...(processScout ? scoutLeads : []),
  ]

  let stats: PipelineStats | undefined

  if (toProcess.length > 0) {
    const t0 = Date.now()
    try {
      const batch = await processAndStoreBatch({
        organizationId: input.organizationId,
        userId: input.userId,
        leads: toProcess,
      })
      stats = batch.stats
      phases.push({
        ok: true,
        agent: "persister",
        durationMs: Date.now() - t0,
        data: {
          ...batch.stats,
          pipelineAgents: ["verifier", "enricher", "scorer", "persister"],
        },
        note: `${batch.stats.qualified} qualificados / ${batch.stats.discarded} descartados`,
      })
      // métricas sintéticas das fases internas
      phases.push({
        ok: true,
        agent: "verifier",
        durationMs: 0,
        data: { total: batch.stats.total },
        note: "embutido no pipeline",
      })
      phases.push({
        ok: true,
        agent: "enricher",
        durationMs: 0,
        data: {
          enrichCalls: batch.stats.enrichCalls,
          enrichSaved: batch.stats.enrichSaved,
        },
        note: "enrich seletivo (só shouldEnrich)",
      })
      phases.push({
        ok: true,
        agent: "scorer",
        durationMs: 0,
        data: { method: "vector|heuristic" },
        note: "Upstash ou heurística",
      })
    } catch (e) {
      phases.push({
        ok: false,
        agent: "persister",
        durationMs: Date.now() - t0,
        error: e instanceof Error ? e.message : "pipeline falhou",
      })
      return finalize({
        cycleId,
        organizationId: input.organizationId,
        userId: input.userId,
        startedAt,
        phases,
        ok: false,
        summary: "Falha no pipeline de leads",
        stats,
      })
    }
  } else {
    phases.push({
      ok: true,
      agent: "persister",
      durationMs: 0,
      data: { total: 0 },
      skipped: true,
      note: "Nenhum lead para processar (ative scout ou envie leads)",
    })
  }

  const summaryParts = [
    health.ok ? "health✓" : "health✗",
    icp.ok ? (icp.skipped ? "icp~" : "icp✓") : "icp✗",
    opts.scout ? `scout=${scoutLeads.length}` : "scout-off",
    stats
      ? `q=${stats.qualified}/d=${stats.discarded}/n=${stats.total}`
      : "no-pipeline",
  ]

  return finalize({
    cycleId,
    organizationId: input.organizationId,
    userId: input.userId,
    startedAt,
    phases,
    ok: true,
    summary: summaryParts.join(" · "),
    stats,
  })
}

async function finalize(input: {
  cycleId: string
  organizationId: string
  userId: string
  startedAt: Date
  phases: AgentResult[]
  ok: boolean
  summary: string
  stats?: PipelineStats
}): Promise<AgentCycleReport> {
  const finishedAt = new Date()
  const report: AgentCycleReport = {
    cycleId: input.cycleId,
    organizationId: input.organizationId,
    startedAt: input.startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    durationMs: finishedAt.getTime() - input.startedAt.getTime(),
    ok: input.ok,
    phases: input.phases,
    stats: input.stats,
    summary: input.summary,
  }

  try {
    await db.insert(agentRuns).values({
      id: input.cycleId,
      organizationId: input.organizationId,
      actorUserId: input.userId,
      cycleType: "intelligence",
      ok: input.ok,
      summary: input.summary,
      stats: input.stats ?? {},
      phases: input.phases as unknown as Record<string, unknown>[],
      durationMs: report.durationMs,
    })
  } catch (e) {
    console.error("[orchestrator] agent_runs insert failed", e)
    // não falha o report se a tabela ainda não existir
  }

  try {
    await logActivity({
      organizationId: input.organizationId,
      actorUserId: input.userId,
      entityType: "automation",
      entityId: input.cycleId,
      action: input.ok ? "automation_ran" : "automation_failed",
      summary: `Ciclo agentes: ${input.summary}`,
      meta: {
        kind: "agent_cycle",
        ok: input.ok,
        stats: input.stats,
      },
    })
  } catch {
    /* activity opcional se schema divergir */
  }

  return report
}
