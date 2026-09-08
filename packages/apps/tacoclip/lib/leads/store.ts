import { and, desc, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { agencyLeads } from "@/lib/db/schema"
import { logActivity } from "@/lib/db/activity"
import type { ProcessLeadResult, RawLead } from "./types"
import { processLead } from "./process"

export async function listLeads(organizationId: string, limit = 50) {
  return db
    .select()
    .from(agencyLeads)
    .where(eq(agencyLeads.organizationId, organizationId))
    .orderBy(desc(agencyLeads.createdAt))
    .limit(limit)
}

export async function processAndStoreLead(input: {
  organizationId: string
  userId: string
  lead: RawLead
}) {
  const result = await processLead(input.lead)
  const row = await persistResult(input.organizationId, input.userId, input.lead, result)
  return { result, row }
}

export async function processAndStoreBatch(input: {
  organizationId: string
  userId: string
  leads: RawLead[]
}) {
  const rows = []
  const results: ProcessLeadResult[] = []
  let enrichCalls = 0
  let qualified = 0
  let discarded = 0

  for (const lead of input.leads) {
    const { result, row } = await processAndStoreLead({
      organizationId: input.organizationId,
      userId: input.userId,
      lead,
    })
    results.push(result)
    rows.push(row)
    if (result.status === "qualified") {
      qualified++
      if (result.enriched) enrichCalls++
    } else discarded++
  }

  return {
    results,
    rows,
    stats: {
      total: input.leads.length,
      qualified,
      discarded,
      enrichCalls,
      enrichSaved: input.leads.length - enrichCalls,
    },
  }
}

async function persistResult(
  organizationId: string,
  userId: string,
  original: RawLead,
  result: ProcessLeadResult,
) {
  if (result.status === "discarded") {
    const lead = result.lead ?? original
    const [row] = await db
      .insert(agencyLeads)
      .values({
        organizationId,
        name: lead.name,
        title: lead.title ?? null,
        company: lead.company,
        industry: lead.industry ?? null,
        email: lead.email ?? null,
        phone: lead.phone ?? null,
        linkedinUrl: lead.linkedinUrl ?? null,
        website: lead.website ?? null,
        companySize: lead.companySize ?? null,
        status: "discarded",
        verificationScore: result.phase === "verify" ? result.score : null,
        semanticScore: result.phase === "semantic" ? result.score : null,
        finalScore: result.score,
        reasons: result.reasons ?? [],
        enriched: false,
        source: lead.source ?? "manual",
        meta: { phase: result.phase },
        createdBy: userId,
      })
      .returning()
    return row
  }

  const lead = result.lead
  const [row] = await db
    .insert(agencyLeads)
    .values({
      id: lead.id,
      organizationId,
      name: lead.name,
      title: lead.title ?? null,
      company: lead.company,
      industry: lead.industry ?? null,
      email: lead.email ?? null,
      phone: lead.phone ?? null,
      linkedinUrl: lead.linkedinUrl ?? null,
      website: lead.website ?? null,
      companySize: lead.companySize ?? null,
      status: "qualified",
      verificationScore: result.verificationScore,
      semanticScore: result.semanticScore,
      finalScore: result.finalScore,
      reasons: result.reasons,
      enriched: result.enriched,
      source: lead.source ?? "manual",
      meta: { enrichmentProvider: lead.enrichmentProvider },
      createdBy: userId,
    })
    .returning()

  await logActivity({
    organizationId,
    actorUserId: userId,
    entityType: "client",
    entityId: row.id,
    action: "created",
    summary: `Lead qualificado: ${row.name} @ ${row.company} (${row.finalScore})`,
    meta: { finalScore: row.finalScore, type: "lead" },
  })

  return row
}

export async function getLead(organizationId: string, leadId: string) {
  const [row] = await db
    .select()
    .from(agencyLeads)
    .where(and(eq(agencyLeads.id, leadId), eq(agencyLeads.organizationId, organizationId)))
    .limit(1)
  return row ?? null
}
