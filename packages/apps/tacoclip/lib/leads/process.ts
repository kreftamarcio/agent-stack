/**
 * Fluxo end-to-end de leads (A+B+C+D)
 *
 * CEO ICP → Verificador → (enrich se valer) → Scoring semântico → qualify/discard
 */

import { IDEAL_CUSTOMER_PROFILE } from "./ceo-icp"
import { isRealEmail } from "./authenticity"
import { verifyLead } from "./lead-verifier"
import { enrichLeadWithRapidAPI } from "./enrichment"
import { calculateSemanticScore, combineScores } from "./scoring"
import { leadToEmbeddingText, upsertLeadEmbedding } from "./vector"
import type { ProcessLeadResult, RawLead } from "./types"

function isLocalAuthenticated(lead: RawLead) {
  return (
    lead.source?.startsWith("local-business") ||
    lead.raw?.provider === "local-business-data" ||
    lead.raw?.authenticated === true
  )
}

export async function processLead(rawLead: RawLead): Promise<ProcessLeadResult> {
  // 1) Verificação barata
  const verification = verifyLead(rawLead)
  if (!verification.isValid) {
    return {
      status: "discarded",
      phase: "verify",
      score: verification.score,
      reasons: verification.reasons,
      lead: rawLead,
    }
  }

  // 2) Enriquecimento condicional — só dados autenticados
  let enriched = rawLead
  let didEnrich = false
  if (verification.shouldEnrich) {
    // Maps details: LBD business-details + google-maps-extractor2 (pt/br)
    if (isLocalAuthenticated(rawLead) && rawLead.raw?.business_id) {
      const { enrichFromBusinessDetails } = await import("./local-business")
      enriched = await enrichFromBusinessDetails(rawLead)
      didEnrich = true
      try {
        const { enrichLeadWithMapsExtractor2 } = await import("./maps-extractor2")
        enriched = await enrichLeadWithMapsExtractor2(enriched)
      } catch (e) {
        console.warn("[process] maps-extractor2 skip", e)
      }
    }
    // Se ainda sem e-mail e tem website → contact crawler (API autenticada)
    if (!isRealEmail(enriched.email) && enriched.website) {
      enriched = await enrichLeadWithRapidAPI(enriched)
      didEnrich = true
    }
    if (enriched.email && !isRealEmail(enriched.email)) {
      enriched = { ...enriched, email: undefined }
    }
  }

  // 2b) WhatsApp validator (só se já temos telefone real da API)
  if (enriched.phone && process.env.RAPIDAPI_WA_VALIDATE !== "false") {
    try {
      const { validateWhatsAppNumber } = await import("./whatsapp-validate")
      const wa = await validateWhatsAppNumber(enriched.phone)
      enriched = {
        ...enriched,
        raw: {
          ...(enriched.raw ?? {}),
          whatsapp: {
            checked: true,
            hasWhatsApp: wa.hasWhatsApp,
            status: wa.status,
            phoneNormalized: wa.phone,
          },
        },
      }
      // Opcional: não descarta só por WA — marca e bônus no score depois
    } catch (e) {
      console.warn("[process] WA validate skipped", e)
    }
  }

  // 3) Scoring semântico
  const semantic = await calculateSemanticScore(enriched)
  // Leads locais autenticados: peso maior nos dados Maps (já validados)
  const finalScore = isLocalAuthenticated(enriched)
    ? Math.round(verification.score * 0.65 + semantic.score * 0.35)
    : combineScores(verification.score, semantic.score)

  // Local SC: limiar 75 (real + útil). Corporativo: 85 ICP.
  const minScore = isLocalAuthenticated(enriched)
    ? 75
    : IDEAL_CUSTOMER_PROFILE.minMatchScore

  if (finalScore < minScore) {
    return {
      status: "discarded",
      phase: "semantic",
      score: finalScore,
      reasons: [
        ...verification.reasons,
        `Semântico ${semantic.score} (${semantic.method})`,
        `Final ${finalScore} < ${minScore}`,
      ],
      lead: enriched,
    }
  }

  // 4) Persistir embedding dos qualificados (namespace tacoclip)
  const id = enriched.id ?? crypto.randomUUID()
  const withId = { ...enriched, id }
  await upsertLeadEmbedding(id, leadToEmbeddingText(withId), {
    company: withId.company,
    title: withId.title,
    finalScore,
  })

  return {
    status: "qualified",
    lead: withId,
    verificationScore: verification.score,
    semanticScore: semantic.score,
    finalScore,
    reasons: [
      ...verification.reasons,
      `Semântico ${semantic.score} via ${semantic.method}`,
      `Final ${finalScore}`,
    ],
    enriched: didEnrich,
  }
}

export async function processLeadBatch(leads: RawLead[]) {
  const results: ProcessLeadResult[] = []
  let discarded = 0
  let qualified = 0
  let enrichCalls = 0

  for (const lead of leads) {
    const r = await processLead(lead)
    results.push(r)
    if (r.status === "discarded") discarded++
    if (r.status === "qualified") {
      qualified++
      if (r.enriched) enrichCalls++
    }
  }

  return {
    results,
    stats: {
      total: leads.length,
      qualified,
      discarded,
      enrichCalls,
      enrichSaved: leads.length - enrichCalls,
    },
  }
}
