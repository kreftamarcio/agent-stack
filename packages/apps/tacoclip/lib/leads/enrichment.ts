/**
 * Agente de Enriquecimento — RapidAPI (inteligente)
 * SÓ chama se shouldEnrich === true (verificador).
 *
 * API ativa (útil p/ BR e global):
 *   website-contactcrawler.p.rapidapi.com
 *   POST /scrape  { "domain": "empresa.com.br" }
 *   → emails, phoneNumbers, socialLinks
 *
 * Env:
 *  RAPIDAPI_KEY
 *  RAPIDAPI_HOST              (default: website-contactcrawler…)
 *  RAPIDAPI_ENRICH_PATH       (default: /scrape)
 *
 * Requer domain/website no lead — sem domínio não gasta call.
 */

import { isRealEmail, isRealWebsite } from "./authenticity"
import type { EnrichedLead, RawLead } from "./types"
import { isRapidApiConfigured, rapidFetch } from "@/lib/rapidapi/client"

export function isEnrichmentConfigured(): boolean {
  return Boolean(isRapidApiConfigured() && process.env.RAPIDAPI_HOST)
}

function extractDomain(input?: string | null): string | null {
  if (!input) return null
  let s = input.trim().toLowerCase()
  if (!s) return null

  // bare domain: empresa.com.br
  if (!s.includes("://") && !s.includes(" ") && s.includes(".")) {
    // rejeita "Empresa LTDA" sem ponto de domínio real
    if (/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9-]+)+$/i.test(s.replace(/^www\./, ""))) {
      return s.replace(/^www\./, "")
    }
  }

  try {
    if (!/^https?:\/\//i.test(s)) s = `https://${s}`
    const u = new URL(s)
    const host = u.hostname.replace(/^www\./, "")
    if (host.includes(".")) return host
  } catch {
    /* ignore */
  }
  return null
}

async function scrapeContacts(domain: string): Promise<Record<string, unknown> | null> {
  const host = process.env.RAPIDAPI_HOST || "website-contactcrawler.p.rapidapi.com"
  const path = process.env.RAPIDAPI_ENRICH_PATH || "/scrape"
  const res = await rapidFetch<Record<string, unknown>>({
    host,
    path,
    method: "POST",
    body: { domain },
    timeoutMs: 20_000,
  })

  if (!res.ok) {
    console.warn("[enrichment] contact crawler HTTP", res.status, res.error)
    return null
  }
  return res.data
}

/**
 * Enriquece lead via website contact crawler.
 * Input útil: website OU domain em company (ex: "acme.com.br").
 */
export async function enrichLeadWithRapidAPI(lead: RawLead): Promise<EnrichedLead> {
  if (!isRapidApiConfigured()) {
    return {
      ...lead,
      enrichmentProvider: "none",
      enrichedAt: new Date().toISOString(),
    }
  }

  if (!process.env.RAPIDAPI_HOST) {
    return {
      ...lead,
      enrichmentProvider: "rapidapi-unconfigured-host",
      enrichedAt: new Date().toISOString(),
    }
  }

  try {
    const domain =
      extractDomain(lead.website) ||
      extractDomain(lead.company) ||
      null

    if (!domain) {
      // Não chama API — economiza crédito (empresa sem site/domínio)
      return {
        ...lead,
        enrichmentProvider: "skipped-no-domain",
        enrichedAt: new Date().toISOString(),
        raw: {
          ...(lead.raw ?? {}),
          hint: "Informe website ou domínio (ex: empresa.com.br) para enriquecer contatos.",
        },
      }
    }

    const contacts = await scrapeContacts(domain)
    if (!contacts) {
      return {
        ...lead,
        website: lead.website || `https://${domain}`,
        enrichmentProvider: "rapidapi-contact-error",
        enrichedAt: new Date().toISOString(),
      }
    }

    const emails = (contacts.emails as string[] | undefined) ?? []
    const phones = (contacts.phoneNumbers as string[] | undefined) ?? []
    const social = (contacts.socialLinks as Record<string, string>) ?? {}

    // Só e-mails que passam no filtro anti-fake
    const realEmails = emails.filter((e) => isRealEmail(e))
    const email = isRealEmail(lead.email) ? lead.email : realEmails[0]

    const phone =
      lead.phone ||
      phones.find((p) => p.replace(/\D/g, "").length >= 10) ||
      undefined

    return {
      ...lead,
      email: email || undefined,
      phone,
      website: isRealWebsite(lead.website) ? lead.website : `https://${domain}`,
      enrichmentProvider: "rapidapi-contactcrawler",
      enrichedAt: new Date().toISOString(),
      raw: {
        ...(lead.raw ?? {}),
        domain,
        socialLinks: social,
        emailsFound: realEmails.length,
        phonesFound: phones.length,
        contactCrawl: contacts,
        // não persistir lista bruta com lixo se vazio útil
        emailsSample: realEmails.slice(0, 5),
      },
    }
  } catch (err) {
    console.error("[enrichment] failed", err)
    return {
      ...lead,
      enrichmentProvider: "rapidapi-exception",
      enrichedAt: new Date().toISOString(),
    }
  }
}
