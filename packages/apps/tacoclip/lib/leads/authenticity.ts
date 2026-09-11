/**
 * Filtro anti-fake: só passa o que veio autenticado da API
 * com sinais mínimos de negócio real.
 */

import {
  addressLooksLikeSC,
  isInsideSantaCatarina,
  SC_EXCLUDE_NAME_PATTERNS,
} from "./sc-region"
import type { LocalBusinessHit } from "./local-business"

const FAKE_DOMAIN = /^(example\.|test\.|localhost|wixsite\.|myshopify\.|godaddysites\.)/i
const FAKE_PHONE = /^(0{6,}|1{6,}|123456|000000)/
const FAKE_EMAIL = /no[-_]?reply|example\.com|test@|email@email|user@domain/i

/** Bounding box aproximado do Brasil continental */
const BR_BOUNDS = {
  latMin: -34.0,
  latMax: 5.5,
  lngMin: -74.0,
  lngMax: -32.0,
}

const BR_ADDR_MARKERS = [
  "brasil",
  "brazil",
  " - sc",
  ", sc",
  "santa catarina",
  " - pr",
  ", pr",
  "paraná",
  "parana",
  " - rs",
  ", rs",
  "rio grande do sul",
  " - sp",
  ", sp",
  "são paulo",
  "sao paulo",
  " - rj",
  ", rj",
  " - mg",
  ", mg",
  " - df",
  "brasília",
  "brasilia",
  " - pe",
  " - ba",
  " - ce",
  " - go",
  " - am",
  "florianópolis",
  "joinville",
  "curitiba",
  "porto alegre",
]

function isInsideBrazil(lat?: number | null, lng?: number | null): boolean {
  if (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) return false
  return (
    lat >= BR_BOUNDS.latMin &&
    lat <= BR_BOUNDS.latMax &&
    lng >= BR_BOUNDS.lngMin &&
    lng <= BR_BOUNDS.lngMax
  )
}

function addressLooksLikeBR(address?: string | null): boolean {
  if (!address) return false
  const a = address.toLowerCase()
  return BR_ADDR_MARKERS.some((m) => a.includes(m)) || addressLooksLikeSC(address)
}

export type AuthenticityResult = {
  ok: boolean
  reasons: string[]
  score: number // 0–100 confiança nos dados
}

/**
 * Valida hit do local-business-data (Google via RapidAPI).
 * Rejeita sem ID autenticado, sem contato, fora do Brasil ou nome lixo.
 * Bônus para SC (núcleo TACOCLIP).
 */
export function validateLocalBusinessHit(b: LocalBusinessHit): AuthenticityResult {
  const reasons: string[] = []
  let score = 0

  const name = (b.name || "").trim()
  if (name.length < 3) {
    return { ok: false, reasons: ["Nome ausente/curto"], score: 0 }
  }

  for (const re of SC_EXCLUDE_NAME_PATTERNS) {
    if (re.test(name)) {
      return { ok: false, reasons: ["Excluído: concorrente/ruído/fake pattern"], score: 0 }
    }
  }

  // Obrigatório: ID da API (prova de origem autenticada)
  const apiId = b.business_id || b.place_id || b.google_id
  if (!apiId || apiId === "0x0:0x0") {
    return { ok: false, reasons: ["Sem business_id/place_id autenticado"], score: 0 }
  }
  score += 25
  reasons.push("ID autenticado na API")

  const phone = (b.phone_number || b.phone || "").replace(/\D/g, "")
  const website = (b.website || "").trim()
  const address = (b.full_address || "").trim()

  const hasPhone = phone.length >= 10 && !FAKE_PHONE.test(phone)
  const hasWebsite =
    /^https?:\/\//i.test(website) &&
    !FAKE_DOMAIN.test(website.replace(/^https?:\/\//, ""))
  const hasAddress = address.length >= 12

  if (!hasPhone && !hasWebsite && !hasAddress) {
    return {
      ok: false,
      reasons: ["Sem telefone, site ou endereço real"],
      score: 10,
    }
  }

  if (hasPhone) {
    score += 25
    reasons.push("Telefone real")
  }
  if (hasWebsite) {
    score += 25
    reasons.push("Website real")
  }
  if (hasAddress) {
    score += 10
    reasons.push("Endereço presente")
  }

  // Geografia: Brasil obrigatório; SC/Sul ganham bônus
  const inSC = isInsideSantaCatarina(b.latitude, b.longitude) || addressLooksLikeSC(address)
  const inBR = isInsideBrazil(b.latitude, b.longitude) || addressLooksLikeBR(address)

  if (!inBR && !inSC) {
    return {
      ok: false,
      reasons: ["Fora do Brasil (coords/endereço) — playground US descartado"],
      score: Math.min(score, 30),
    }
  }

  if (inSC) {
    score += 15
    reasons.push("Região SC (núcleo)")
  } else if (inBR) {
    score += 10
    reasons.push("Região Brasil")
  }

  if (!hasWebsite && !hasPhone) {
    return {
      ok: false,
      reasons: ["Só endereço sem telefone/site — baixa confiança p/ contato"],
      score,
    }
  }

  score = Math.min(100, score)
  const ok = score >= 55 && Boolean(apiId) && (hasPhone || hasWebsite)

  return { ok, reasons, score }
}

export function isRealEmail(email?: string | null): boolean {
  if (!email || !email.includes("@")) return false
  if (FAKE_EMAIL.test(email)) return false
  const domain = email.split("@")[1] || ""
  if (FAKE_DOMAIN.test(domain)) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isRealWebsite(url?: string | null): boolean {
  if (!url) return false
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`)
    if (FAKE_DOMAIN.test(u.hostname)) return false
    return u.hostname.includes(".")
  } catch {
    return false
  }
}

// extend hit type for google_id optional
declare module "./local-business" {
  // no-op — google_id on hit
}
