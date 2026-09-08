/**
 * RapidAPI google-maps-extractor2
 * Host: google-maps-extractor2.p.rapidapi.com
 *
 * Endpoints autenticados (teste real):
 *  GET /business_details?business_id=&lang=pt&country=br
 *  GET /business_photos_categories?business_id=&lang=pt&country=br
 *  GET /business_photos?business_id=&lang=&country=
 *  GET /autocomplete?query=&lang=pt&country=br
 *
 * NÃO tem search por lat/lng — a busca de empresas SC/BR vem do
 * local-business-data; este módulo ENRIQUECE com details reais
 * (endereço completo, site, telefone, categorias de foto).
 *
 * Defaults TACOCLIP: lang=pt, country=br
 */

import { isRapidApiConfigured, rapidFetch } from "@/lib/rapidapi/client"

const DEFAULT_HOST = "google-maps-extractor2.p.rapidapi.com"

export function isMapsExtractor2Configured(): boolean {
  return isRapidApiConfigured()
}

function host() {
  return process.env.RAPIDAPI_MAPS2_HOST || DEFAULT_HOST
}

async function maps2Get(path: string, params: Record<string, string>) {
  if (!isRapidApiConfigured()) return null
  const res = await rapidFetch<Record<string, unknown>>({
    host: host(),
    path,
    method: "GET",
    query: params,
    timeoutMs: 30_000,
  })

  if (!res.ok) {
    console.warn("[maps-extractor2] HTTP", res.status, path, res.error)
    return null
  }
  return res.data
}

export type Maps2Details = {
  name?: string
  phone_number?: string
  website?: string
  full_address?: string
  city?: string
  state?: string
  country?: string
  google_id?: string
  place_id?: string
  status?: string
  description?: string
  type?: string
  subtypes?: string[]
  latitude?: number
  longitude?: number
  rating?: number
  review_count?: number
}

/**
 * Detalhes do negócio — sempre pt/br no TACOCLIP (SC/Sul/BR).
 */
export async function fetchBusinessDetailsBr(
  businessId: string,
  opts?: { lang?: string; country?: string },
): Promise<Maps2Details | null> {
  if (!businessId) return null
  const json = await maps2Get("/business_details", {
    business_id: businessId,
    lang: opts?.lang || "pt",
    country: opts?.country || "br",
  })
  if (!json || json.status !== true) return null
  const data = json.data as Maps2Details | null
  if (!data?.name && !data?.full_address) return null
  return data
}

export async function fetchPhotoCategoriesBr(businessId: string) {
  if (!businessId) return []
  const json = await maps2Get("/business_photos_categories", {
    business_id: businessId,
    lang: "pt",
    country: "br",
  })
  if (!json || json.status !== true) return []
  return (json.data as Array<{ name?: string; hash?: string }>) ?? []
}

/** Autocomplete de lugar (ex.: Florianópolis SC) */
export async function autocompletePlaceBr(query: string) {
  const json = await maps2Get("/autocomplete", {
    query,
    lang: "pt",
    country: "br",
  })
  if (!json || json.status !== true) return []
  return (json.data as Array<{ title?: string; description?: string }>) ?? []
}

/**
 * Enriquece lead local com details do maps-extractor2 (dados reais).
 * Só se tiver business_id da busca Maps autenticada.
 */
export async function enrichLeadWithMapsExtractor2<
  T extends {
    phone?: string
    website?: string
    location?: string
    industry?: string
    raw?: Record<string, unknown>
  },
>(lead: T): Promise<T> {
  const businessId = lead.raw?.business_id as string | undefined
  if (!businessId || !process.env.RAPIDAPI_KEY) return lead

  const details = await fetchBusinessDetailsBr(businessId)
  if (!details) {
    return {
      ...lead,
      raw: {
        ...(lead.raw ?? {}),
        maps2: { ok: false },
      },
    }
  }

  let website = details.website || lead.website
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`

  const location =
    details.full_address ||
    [details.city, details.state, details.country].filter(Boolean).join(" - ") ||
    lead.location

  return {
    ...lead,
    phone: lead.phone || details.phone_number,
    website: website || lead.website,
    location: location || lead.location,
    industry: lead.industry || details.type || details.subtypes?.[0],
    raw: {
      ...(lead.raw ?? {}),
      maps2: {
        ok: true,
        name: details.name,
        place_id: details.place_id,
        google_id: details.google_id,
        rating: details.rating,
        review_count: details.review_count,
        description: details.description?.slice(0, 400),
        country: details.country || "br",
        lang: "pt",
      },
    },
  }
}
