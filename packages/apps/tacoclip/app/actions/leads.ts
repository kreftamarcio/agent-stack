"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { AuthError, requireWrite } from "@/lib/org/session"
import { processAndStoreBatch, listLeads } from "@/lib/leads/store"
import { fail, ok } from "@/lib/utils"
import type { ActionResult } from "@/types/agency"
import type { RawLead } from "@/lib/leads/types"

const leadSchema = z.object({
  name: z.string().min(2).max(120),
  title: z.string().max(160).optional().default(""),
  company: z.string().min(2).max(160),
  industry: z.string().max(120).optional(),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(40).optional(),
  source: z.string().max(60).optional(),
})

const batchSchema = z.object({
  leads: z.array(leadSchema).min(1).max(50),
})

export async function processLeadsAction(
  raw: z.infer<typeof batchSchema>,
): Promise<
  ActionResult<{
    stats: {
      total: number
      qualified: number
      discarded: number
      enrichCalls: number
      enrichSaved: number
    }
  }>
> {
  try {
    const ctx = await requireWrite()
    const data = batchSchema.parse(raw)
    const leads: RawLead[] = data.leads.map((l) => ({
      name: l.name,
      title: l.title ?? "",
      company: l.company,
      industry: l.industry,
      linkedinUrl: l.linkedinUrl || undefined,
      email: l.email || undefined,
      phone: l.phone,
      source: l.source ?? "manual-ui",
    }))

    const { stats } = await processAndStoreBatch({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      leads,
    })

    revalidatePath("/leads")
    return ok({ stats })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof z.ZodError) return fail(e.issues[0]?.message ?? "Dados inválidos")
    console.error(e)
    return fail("Falha ao processar leads.")
  }
}

export async function listLeadsAction() {
  const { requireOrg } = await import("@/lib/org/session")
  const ctx = await requireOrg()
  return listLeads(ctx.organizationId)
}

const localSearchSchema = z.object({
  query: z.string().min(2).max(120).optional(),
  /** Aceita number ou string "-27,5954" (vírgula BR → ponto na API) */
  lat: z.union([z.number(), z.string()]).optional(),
  lng: z.union([z.number(), z.string()]).optional(),
  region: z.string().min(2).max(10).optional(),
  language: z.string().min(2).max(15).optional(),
  limit: z.number().int().min(1).max(20).optional(),
  /** Hub: floripa | joinville | curitiba | sao-paulo | … (br-regions) */
  hubId: z.string().optional(),
  mode: z.enum(["search", "reverse"]).optional(),
  /** v1 search | v2 search-nearby | both (padrão) */
  endpoint: z.enum(["search", "search-nearby", "both"]).optional(),
  process: z.boolean().optional(),
})

/** Extrai negócios via local-business-data (BR/SC) e opcionalmente processa no pipeline. */
export async function searchLocalBusinessLeadsAction(
  raw: z.infer<typeof localSearchSchema>,
): Promise<
  ActionResult<{
    found: number
    stats?: {
      total: number
      qualified: number
      discarded: number
      enrichCalls: number
      enrichSaved: number
    }
  }>
> {
  try {
    const ctx = await requireWrite()
    const data = localSearchSchema.parse(raw)
    const {
      extractLeadsFromLocalSearch,
      extractLeadsFromReverseGeo,
      DEFAULT_SC_COORDS,
      getHub: getScHub,
    } = await import("@/lib/leads/local-business")
    const { getBrHub } = await import("@/lib/leads/br-regions")

    // Prefer hub BR (SC/Sul/Brasil); fallback SC legacy; fallback Floripa
    const brHub = data.hubId ? getBrHub(data.hubId) : undefined
    const scHub = data.hubId ? getScHub(data.hubId) : undefined
    const hub = brHub || scHub
    const lat = data.lat ?? hub?.lat ?? DEFAULT_SC_COORDS.lat
    const lng = data.lng ?? hub?.lng ?? DEFAULT_SC_COORDS.lng
    // API local-business: region ISO (br), language pt
    const region = data.region ?? "br"
    const language = data.language ?? "pt"
    const mode = data.mode ?? "search"
    const shouldProcess = data.process ?? true

    let leads
    let filterMeta: { rawFromApi: number; afterAuthFilter: number } | undefined

    if (mode === "reverse") {
      const out = await extractLeadsFromReverseGeo({
        lat,
        lng,
        region,
        language,
      })
      leads = out.leads
      filterMeta = out.meta
    } else {
      if (!data.query) return fail("Informe a query de busca.")
      const out = await extractLeadsFromLocalSearch({
        query: data.query,
        lat,
        lng,
        limit: data.limit ?? 10,
        region,
        language,
        hubId: data.hubId,
        endpoint: data.endpoint ?? "both",
      })
      leads = out.leads
      filterMeta = out.meta
    }

    if (!leads.length) {
      return ok({
        found: 0,
        stats: filterMeta
          ? {
              total: filterMeta.rawFromApi,
              qualified: 0,
              discarded: filterMeta.rawFromApi - filterMeta.afterAuthFilter,
              enrichCalls: 0,
              enrichSaved: filterMeta.rawFromApi,
            }
          : undefined,
      })
    }

    if (!shouldProcess) {
      return ok({ found: leads.length })
    }

    const { stats } = await processAndStoreBatch({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      leads,
    })

    revalidatePath("/leads")
    return ok({ found: leads.length, stats })
  } catch (e) {
    if (e instanceof AuthError) return fail(e.message, e.code)
    if (e instanceof z.ZodError) return fail(e.issues[0]?.message ?? "Dados inválidos")
    console.error(e)
    return fail("Falha na busca local de negócios.")
  }
}
