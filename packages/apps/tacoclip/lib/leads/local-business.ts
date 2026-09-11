/**
 * RapidAPI local-business-data — v1 + v2 (endpoints complementares)
 *
 * v1:
 *   GET /reverse-geocoding?lat=&lng=&region=&language=
 *   GET /search?query=&lat=&lng=&region=&language=&limit=
 *
 * v2 (mesmo host, endpoints extras — dados mais ricos):
 *   GET /search?…&extract_emails_and_contacts=true
 *   GET /search-nearby?query=&lat=&lng=&region=&language=&limit=
 *   GET /business-details?business_id=&extract_emails_and_contacts=true
 *
 * Região TACOCLIP: br + pt + hubs SC. Zero dados inventados.
 */

import type { RawLead } from "./types"
import {
  DEFAULT_SC_COORDS,
  SC_HUBS,
  getHub,
  type ScHub,
} from "./sc-region"
import { isRealEmail, validateLocalBusinessHit } from "./authenticity"
import { isRapidApiConfigured, rapidFetch } from "@/lib/rapidapi/client"

export { DEFAULT_SC_COORDS, SC_HUBS, getHub }
export type { ScHub }

const DEFAULT_HOST = "local-business-data.p.rapidapi.com"

export function isLocalBusinessConfigured(): boolean {
  return isRapidApiConfigured()
}

function host() {
  return process.env.RAPIDAPI_LBD_HOST || DEFAULT_HOST
}

export function parseCoord(value: string | number): number {
  if (typeof value === "number") return value
  const n = Number(String(value).trim().replace(",", "."))
  if (Number.isNaN(n)) throw new Error(`Coordenada inválida: ${value}`)
  return n
}

async function lbdGet(
  path: string,
  params: Record<string, string | number | boolean | undefined | null>,
): Promise<Record<string, unknown> | null> {
  if (!isRapidApiConfigured()) return null
  const res = await rapidFetch<Record<string, unknown>>({
    host: host(),
    path,
    method: "GET",
    query: params,
    timeoutMs: 30_000,
  })

  if (!res.ok) {
    console.warn("[local-business] HTTP", res.status, path, res.error)
    return null
  }
  return res.data
}

export type EmailsAndContacts = {
  emails?: string[]
  phone_numbers?: string[]
  facebook?: string | null
  instagram?: string | null
  linkedin?: string | null
}

export type LocalBusinessHit = {
  name: string
  phone_number?: string
  phone?: string
  website?: string
  full_address?: string
  type?: string
  subtypes?: string[]
  business_id?: string
  place_id?: string
  google_id?: string
  latitude?: number
  longitude?: number
  city?: string
  state?: string
  country?: string
  business_status?: string
  verified?: boolean
  owner_name?: string
  emails_and_contacts?: EmailsAndContacts
  rating?: number
  review_count?: number
}

export type LocalSearchMeta = {
  rawFromApi: number
  afterAuthFilter: number
  endpoint: string
  rejected: Array<{ name: string; reasons: string[] }>
}

export type SearchEndpoint = "search" | "search-nearby" | "reverse-geocoding"

function pickRealEmail(hit: LocalBusinessHit): string | undefined {
  const list = hit.emails_and_contacts?.emails ?? []
  return list.find((e) => isRealEmail(e))
}

function pickPhone(hit: LocalBusinessHit): string | undefined {
  const fromMaps = hit.phone_number || hit.phone
  if (fromMaps && fromMaps.replace(/\D/g, "").length >= 10) return fromMaps
  const fromContacts = hit.emails_and_contacts?.phone_numbers ?? []
  return fromContacts.find((p) => p.replace(/\D/g, "").length >= 10)
}

function filterAuthenticatedHits(data: LocalBusinessHit[]): {
  accepted: LocalBusinessHit[]
  rejected: Array<{ name: string; reasons: string[] }>
} {
  const accepted: LocalBusinessHit[] = []
  const rejected: Array<{ name: string; reasons: string[] }> = []
  const seen = new Set<string>()

  for (const b of data) {
    // Fechado permanentemente → fora
    if (b.business_status && /closed|permanently/i.test(b.business_status)) {
      rejected.push({ name: b.name, reasons: [`Status: ${b.business_status}`] })
      continue
    }

    const auth = validateLocalBusinessHit(b)
    const key = (b.business_id || b.place_id || b.name).toLowerCase()
    if (seen.has(key)) {
      rejected.push({ name: b.name, reasons: ["Duplicado"] })
      continue
    }
    if (!auth.ok) {
      rejected.push({ name: b.name || "?", reasons: auth.reasons })
      continue
    }
    seen.add(key)
    accepted.push(b)
  }
  return { accepted, rejected }
}

/** v1 — reverse geocoding (curl oficial do RapidAPI) */
export async function reverseGeocode(input: {
  lat: number | string
  lng: number | string
  region?: string
  language?: string
}) {
  return lbdGet("/reverse-geocoding", {
    lat: parseCoord(input.lat),
    lng: parseCoord(input.lng),
    region: input.region ?? "br",
    language: input.language ?? "pt",
  })
}

/**
 * v2 — detalhe do negócio com e-mails/contatos extraídos (quando a API achar)
 */
export async function getBusinessDetails(businessId: string, opts?: {
  region?: string
  language?: string
}) {
  if (!businessId) return null
  return lbdGet("/business-details", {
    business_id: businessId,
    region: opts?.region ?? "br",
    language: opts?.language ?? "pt",
    extract_emails_and_contacts: true,
  })
}

/**
 * Busca v1 (/search) ou v2-area (/search-nearby)
 * Sempre com extract_emails_and_contacts=true (dados reais quando existirem)
 */
export async function searchLocalBusinesses(input: {
  query: string
  lat?: number | string
  lng?: number | string
  region?: string
  language?: string
  limit?: number
  zoom?: number
  hubId?: string
  /** search = v1 maps search · search-nearby = v2 area */
  endpoint?: "search" | "search-nearby"
}): Promise<{ hits: LocalBusinessHit[]; meta: LocalSearchMeta }> {
  const hub = input.hubId ? getHub(input.hubId) : undefined
  const lat = parseCoord(input.lat ?? hub?.lat ?? DEFAULT_SC_COORDS.lat)
  const lng = parseCoord(input.lng ?? hub?.lng ?? DEFAULT_SC_COORDS.lng)
  const endpoint = input.endpoint ?? "search"
  const path = endpoint === "search-nearby" ? "/search-nearby" : "/search"
  const apiLimit = Math.min(Math.max((input.limit ?? 10) * 2, 10), 20)

  const params: Record<string, string | number | boolean | undefined> = {
    query: input.query,
    lat,
    lng,
    region: input.region ?? "br",
    language: input.language ?? "pt",
    limit: apiLimit,
    extract_emails_and_contacts: true,
  }
  if (endpoint === "search") {
    params.zoom = input.zoom ?? hub?.zoom ?? 12
  }

  const json = await lbdGet(path, params)

  if (!json || json.status !== "OK") {
    return {
      hits: [],
      meta: { rawFromApi: 0, afterAuthFilter: 0, endpoint: path, rejected: [] },
    }
  }

  const raw = ((json.data as LocalBusinessHit[]) ?? []).filter((d) => d?.name)
  const { accepted, rejected } = filterAuthenticatedHits(raw)

  return {
    hits: accepted.slice(0, input.limit ?? 10),
    meta: {
      rawFromApi: raw.length,
      afterAuthFilter: accepted.length,
      endpoint: path,
      rejected: rejected.slice(0, 20),
    },
  }
}

export function businessToRawLead(
  b: LocalBusinessHit,
  source = "local-business-data",
): RawLead {
  const phone = pickPhone(b)
  const email = pickRealEmail(b)
  let website = b.website?.trim()
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`

  const social = b.emails_and_contacts

  return {
    name: b.owner_name && b.owner_name.length > 2 ? b.owner_name : b.name,
    title: b.type || "Empresa",
    company: b.name,
    industry: b.subtypes?.[0] || b.type || "serviços",
    phone,
    email,
    website,
    location: b.full_address || [b.city, b.state].filter(Boolean).join(", "),
    source,
    raw: {
      business_id: b.business_id,
      place_id: b.place_id,
      google_id: b.google_id,
      latitude: b.latitude,
      longitude: b.longitude,
      authenticated: true,
      provider: "local-business-data",
      verified: b.verified,
      business_status: b.business_status,
      rating: b.rating,
      review_count: b.review_count,
      emails_from_api: b.emails_and_contacts?.emails?.filter(isRealEmail) ?? [],
      social: social
        ? {
            facebook: social.facebook,
            instagram: social.instagram,
            linkedin: social.linkedin,
          }
        : undefined,
    },
  }
}

export async function extractLeadsFromLocalSearch(input: {
  query: string
  lat?: number | string
  lng?: number | string
  limit?: number
  region?: string
  language?: string
  hubId?: string
  /** v1 search | v2 search-nearby | both (merge dedup) */
  endpoint?: "search" | "search-nearby" | "both"
}): Promise<{ leads: RawLead[]; meta: LocalSearchMeta }> {
  const mode = input.endpoint ?? "both"

  if (mode === "both") {
    const [a, b] = await Promise.all([
      searchLocalBusinesses({ ...input, endpoint: "search" }),
      searchLocalBusinesses({ ...input, endpoint: "search-nearby" }),
    ])
    const map = new Map<string, LocalBusinessHit>()
    for (const h of [...a.hits, ...b.hits]) {
      const k = (h.business_id || h.place_id || h.name).toLowerCase()
      if (!map.has(k)) map.set(k, h)
    }
    const merged = Array.from(map.values()).slice(0, input.limit ?? 10)
    return {
      leads: merged.map((h) => businessToRawLead(h)),
      meta: {
        rawFromApi: a.meta.rawFromApi + b.meta.rawFromApi,
        afterAuthFilter: merged.length,
        endpoint: "search+search-nearby",
        rejected: [...a.meta.rejected, ...b.meta.rejected].slice(0, 20),
      },
    }
  }

  const { hits, meta } = await searchLocalBusinesses({
    ...input,
    endpoint: mode,
  })
  return {
    leads: hits.map((h) => businessToRawLead(h)),
    meta,
  }
}

export async function extractLeadsFromReverseGeo(input: {
  lat: number | string
  lng: number | string
  region?: string
  language?: string
}): Promise<{ leads: RawLead[]; meta: LocalSearchMeta }> {
  const json = await reverseGeocode(input)
  if (!json || json.status !== "OK") {
    return {
      leads: [],
      meta: {
        rawFromApi: 0,
        afterAuthFilter: 0,
        endpoint: "/reverse-geocoding",
        rejected: [],
      },
    }
  }
  const raw = ((json.data as LocalBusinessHit[]) ?? []).filter((d) => d?.name)
  const { accepted, rejected } = filterAuthenticatedHits(raw)
  return {
    leads: accepted.map((h) => businessToRawLead(h, "local-business-reverse-geo")),
    meta: {
      rawFromApi: raw.length,
      afterAuthFilter: accepted.length,
      endpoint: "/reverse-geocoding",
      rejected,
    },
  }
}

/**
 * Enrich autenticado v2: business-details com e-mails reais da API
 * (substitui/complementa crawler genérico quando temos business_id)
 */
export async function enrichFromBusinessDetails(lead: RawLead): Promise<RawLead> {
  const businessId = lead.raw?.business_id as string | undefined
  if (!businessId || !process.env.RAPIDAPI_KEY) return lead

  const json = await getBusinessDetails(businessId)
  if (!json || json.status !== "OK") return lead

  // API devolve data como objeto ou array
  const dataRaw = json.data
  const detail = (Array.isArray(dataRaw) ? dataRaw[0] : dataRaw) as
    | LocalBusinessHit
    | undefined
  if (!detail?.name) return lead

  const email = pickRealEmail(detail) || (isRealEmail(lead.email) ? lead.email : undefined)
  const phone = pickPhone(detail) || lead.phone
  let website = detail.website || lead.website
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`

  return {
    ...lead,
    email,
    phone,
    website,
    location: detail.full_address || lead.location,
    raw: {
      ...(lead.raw ?? {}),
      business_details: true,
      emails_from_api: detail.emails_and_contacts?.emails?.filter(isRealEmail) ?? [],
      owner_name: detail.owner_name,
      verified: detail.verified,
    },
  }
}
