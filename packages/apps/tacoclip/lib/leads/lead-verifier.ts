/**
 * Agente Extrator + Verificador
 * - Trilha A: decisores B2B (ICP CEO)
 * - Trilha B: negócios locais SC autenticados (local-business-data)
 */

import { IDEAL_CUSTOMER_PROFILE } from "./ceo-icp"
import { isRealEmail, isRealWebsite } from "./authenticity"
import { addressLooksLikeSC } from "./sc-region"
import type { RawLead, VerificationResult } from "./types"

function includesAny(haystack: string, needles: readonly string[]): boolean {
  const h = haystack.toLowerCase()
  return needles.some((n) => h.includes(n.toLowerCase()))
}

function verifyLocalBusinessLead(lead: RawLead): VerificationResult {
  let score = 45
  const reasons: string[] = []

  const raw = lead.raw ?? {}
  if (!raw.authenticated || raw.provider !== "local-business-data") {
    // reverse-geo source also ok
    if (raw.provider !== "local-business-data" && lead.source !== "local-business-reverse-geo") {
      if (!raw.business_id && !raw.place_id) {
        return {
          isValid: false,
          score: 0,
          reasons: ["Lead local sem marca de API autenticada"],
          shouldEnrich: false,
        }
      }
    }
  }

  if (raw.business_id || raw.place_id) {
    score += 20
    reasons.push("Origem API autenticada (business_id)")
  }

  if (isRealWebsite(lead.website)) {
    score += 20
    reasons.push("Website real")
  }

  if (lead.phone && lead.phone.replace(/\D/g, "").length >= 10) {
    score += 15
    reasons.push("Telefone real")
  }

  // WhatsApp validado (API autenticada) — bônus, não inventa número
  const wa = lead.raw?.whatsapp as { hasWhatsApp?: boolean } | undefined
  if (wa?.hasWhatsApp) {
    score += 10
    reasons.push("WhatsApp válido (API)")
  }

  if (addressLooksLikeSC(lead.location) || isInsideCoordsSC(raw)) {
    score += 12
    reasons.push("Localização SC (núcleo)")
  } else if (isInsideCoordsBR(raw) || looksLikeBRAddress(lead.location)) {
    score += 8
    reasons.push("Localização Brasil")
  } else {
    score -= 30
    reasons.push("Fora do Brasil / localização inválida")
  }

  // Vertical alinhada a comprador de comunicação
  const blob = `${lead.industry} ${lead.title} ${lead.company}`.toLowerCase()
  if (
    includesAny(blob, [
      "indústr",
      "industr",
      "software",
      "tecnolog",
      "clínic",
      "clinic",
      "hospital",
      "univers",
      "faculd",
      "constru",
      "hotel",
      "coopera",
      "saúde",
      "saude",
      "educa",
    ])
  ) {
    score += 10
    reasons.push("Vertical compradora (indústria/saúde/tech/etc)")
  }

  score = Math.max(0, Math.min(100, score))

  // Local track: limiar 65 (dados reais de Maps > cargo CMO inventado)
  const isValid = score >= 65
  // Enrich só se tem website real e ainda sem e-mail real
  const shouldEnrich =
    isValid && isRealWebsite(lead.website) && !isRealEmail(lead.email)

  return { isValid, score, reasons, shouldEnrich }
}

function isInsideCoordsSC(raw: Record<string, unknown>) {
  const lat = raw.latitude as number | undefined
  const lng = raw.longitude as number | undefined
  if (lat == null || lng == null) return false
  return lat >= -29.4 && lat <= -25.9 && lng >= -53.9 && lng <= -48.3
}

function isInsideCoordsBR(raw: Record<string, unknown>) {
  const lat = raw.latitude as number | undefined
  const lng = raw.longitude as number | undefined
  if (lat == null || lng == null) return false
  return lat >= -34 && lat <= 5.5 && lng >= -74 && lng <= -32
}

function looksLikeBRAddress(addr?: string | null) {
  if (!addr) return false
  const a = addr.toLowerCase()
  return (
    addressLooksLikeSC(addr) ||
    /\b(brasil|brazil| - sp|, sp| - rj|, rj| - pr|, pr| - rs|, rs| - mg|brasília|brasilia)\b/i.test(
      a,
    )
  )
}

function verifyCorporateLead(lead: RawLead): VerificationResult {
  let score = 40
  const reasons: string[] = []

  const title = (lead.title || "").trim()
  const company = (lead.company || "").trim()
  const name = (lead.name || "").trim()
  const industry = (lead.industry || "").trim()

  if (!name || name.length < 2) {
    return { isValid: false, score: 10, reasons: ["Nome inválido"], shouldEnrich: false }
  }
  if (!company || company.length < 2) {
    return { isValid: false, score: 15, reasons: ["Empresa ausente"], shouldEnrich: false }
  }

  if (title && includesAny(title, IDEAL_CUSTOMER_PROFILE.targetRoles)) {
    score += 30
    reasons.push("Decisor de alto nível")
  } else if (title) {
    score -= 10
    reasons.push("Cargo não estratégico")
  }

  if (industry && includesAny(industry, IDEAL_CUSTOMER_PROFILE.targetIndustries)) {
    score += 15
    reasons.push("Setor alinhado ao ICP")
  }

  if (isRealWebsite(lead.website)) {
    score += 10
    reasons.push("Website real")
  }

  if (lead.linkedinUrl?.includes("linkedin.com")) {
    score += 8
    reasons.push("LinkedIn")
  }

  if (isRealEmail(lead.email)) {
    score += 5
    reasons.push("E-mail real já presente")
  }

  score = Math.max(0, Math.min(100, score))
  const isValid = score >= IDEAL_CUSTOMER_PROFILE.preFilterScore
  const shouldEnrich =
    isValid &&
    score >= IDEAL_CUSTOMER_PROFILE.enrichThreshold &&
    !isRealEmail(lead.email) &&
    isRealWebsite(lead.website)

  return { isValid, score, reasons, shouldEnrich }
}

export function verifyLead(lead: RawLead): VerificationResult {
  const source = lead.source || ""
  if (
    source.startsWith("local-business") ||
    lead.raw?.provider === "local-business-data" ||
    lead.raw?.authenticated === true
  ) {
    return verifyLocalBusinessLead(lead)
  }
  return verifyCorporateLead(lead)
}

export function filterLeadsForPipeline(leads: RawLead[]) {
  const accepted: Array<{ lead: RawLead; verification: VerificationResult }> = []
  const discarded: Array<{ lead: RawLead; verification: VerificationResult }> = []

  for (const lead of leads) {
    const verification = verifyLead(lead)
    if (verification.isValid) accepted.push({ lead, verification })
    else discarded.push({ lead, verification })
  }

  return {
    accepted,
    discarded,
    tokensSavedEstimate: discarded.length,
  }
}
