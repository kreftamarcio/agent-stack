"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { AuthError, requireOrg, requireWrite } from "@/lib/org/session"
import { runIntelligenceCycle } from "@/lib/agents/orchestrator"
import { listAgentsWithStatus } from "@/lib/agents/registry"
import { listAgentRuns } from "@/lib/agents/store"
import { fail, ok } from "@/lib/utils"
import type { ActionResult } from "@/types/agency"
import type { AgentCycleReport } from "@/lib/agents/types"

const cycleSchema = z.object({
  scout: z.boolean().optional().default(true),
  hubId: z.string().max(40).optional().default("floripa"),
  query: z.string().min(2).max(120).optional(),
  scoutLimit: z.number().int().min(1).max(15).optional().default(6),
  processScout: z.boolean().optional().default(true),
  /** Extrair Drive TACO (tokens cifrados / multi-tenant) */
  driveSync: z.boolean().optional().default(false),
  driveExtractText: z.boolean().optional().default(true),
  driveMaxPages: z.number().int().min(1).max(50).optional().default(25),
})

export async function getAgentsStatusAction() {
  try {
    await requireOrg()
    return ok({ agents: listAgentsWithStatus() })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    return fail("Falha ao listar agentes.")
  }
}

export async function listRecentAgentRunsAction() {
  try {
    const ctx = await requireOrg()
    const runs = await listAgentRuns(ctx.organizationId, 8)
    return ok({ runs })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    return fail(
      "Tabela agent_runs indisponível. Aplique drizzle/0003_agent_runs.sql no Neon.",
    )
  }
}

export async function runIntelligenceCycleAction(
  raw?: z.infer<typeof cycleSchema>,
): Promise<ActionResult<{ report: AgentCycleReport }>> {
  try {
    const ctx = await requireWrite()
    const data = cycleSchema.parse(raw ?? { scout: true })

    const report = await runIntelligenceCycle({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      options: {
        scout: data.scout,
        hubId: data.hubId,
        query: data.query,
        scoutLimit: data.scoutLimit,
        processScout: data.processScout,
        driveSync: data.driveSync,
        driveExtractText: data.driveExtractText,
        driveMaxPages: data.driveMaxPages,
      },
    })

    revalidatePath("/agentes")
    revalidatePath("/leads")
    revalidatePath("/integracoes")
    revalidatePath("/clientes")
    return ok({ report })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof z.ZodError) {
      return fail(e.issues[0]?.message ?? "Dados inválidos")
    }
    console.error(e)
    return fail("Falha ao executar ciclo de agentes.")
  }
}
