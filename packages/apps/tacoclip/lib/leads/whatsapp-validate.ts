/**
 * RapidAPI — WhatsApp Number Validator
 * Host: whatsapp-number-validator3.p.rapidapi.com
 * POST /WhatsappNumberHasItWithToken
 * Body: { "phone_number": "5548988508234" }  // E.164 sem + ou com +
 * Response: { "status": "valid" | ... }
 *
 * Só valida números reais já obtidos (Maps / enrich). Nunca inventa telefone.
 */

import { isRapidApiConfigured, rapidFetch } from "@/lib/rapidapi/client"

const DEFAULT_HOST = "whatsapp-number-validator3.p.rapidapi.com"
const DEFAULT_PATH = "/WhatsappNumberHasItWithToken"

export function isWhatsAppValidatorConfigured(): boolean {
  return isRapidApiConfigured()
}

/** Normaliza para dígitos com DDI (BR 55 se 10–11 dígitos locais). */
export function normalizePhoneE164Digits(phone: string): string | null {
  let d = phone.replace(/\D/g, "")
  if (!d) return null
  // remove zeros à esquerda de formato local
  if (d.startsWith("0")) d = d.replace(/^0+/, "")
  // BR: 10/11 dígitos → prefixa 55
  if (d.length >= 10 && d.length <= 11 && !d.startsWith("55")) {
    d = `55${d}`
  }
  // mínimo internacional razoável
  if (d.length < 12 || d.length > 15) return null
  return d
}

export type WhatsAppValidation = {
  ok: boolean
  status: string
  phone: string
  hasWhatsApp: boolean
  raw?: unknown
  error?: string
}

/**
 * Verifica se o número tem WhatsApp (API autenticada).
 */
export async function validateWhatsAppNumber(
  phone: string,
): Promise<WhatsAppValidation> {
  const normalized = normalizePhoneE164Digits(phone)
  if (!normalized) {
    return {
      ok: false,
      status: "invalid_format",
      phone,
      hasWhatsApp: false,
      error: "Telefone inválido para validação",
    }
  }

  if (!isRapidApiConfigured()) {
    return {
      ok: false,
      status: "not_configured",
      phone: normalized,
      hasWhatsApp: false,
      error: "RAPIDAPI_KEY ausente",
    }
  }

  const host = process.env.RAPIDAPI_WA_HOST || DEFAULT_HOST
  const path = process.env.RAPIDAPI_WA_PATH || DEFAULT_PATH

  try {
    const res = await rapidFetch<{ status?: string; [k: string]: unknown }>({
      host,
      path,
      method: "POST",
      body: { phone_number: normalized },
      timeoutMs: 20_000,
    })

    const data = res.data ?? { status: "parse_error", raw: res.text }

    if (!res.ok) {
      return {
        ok: false,
        status: data.status || `http_${res.status}`,
        phone: normalized,
        hasWhatsApp: false,
        raw: data,
        error: `HTTP ${res.status}`,
      }
    }

    const status = String(data.status || "").toLowerCase()
    const hasWhatsApp =
      status === "valid" ||
      status === "yes" ||
      status === "true" ||
      status === "exists" ||
      status === "registered"

    return {
      ok: true,
      status: data.status || "unknown",
      phone: normalized,
      hasWhatsApp,
      raw: data,
    }
  } catch (e) {
    return {
      ok: false,
      status: "exception",
      phone: normalized,
      hasWhatsApp: false,
      error: e instanceof Error ? e.message : "erro",
    }
  }
}
