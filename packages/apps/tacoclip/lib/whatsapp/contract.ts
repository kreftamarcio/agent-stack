/**
 * WhatsApp Business Antiban — contrato (Épico D)
 *
 * Regras (Dev Senior WhatsApp):
 * 1. Apenas WhatsApp Business API oficial (Cloud API / BSP) — sem web unofficial em massa
 * 2. Templates pré-aprovados para mensagens proativas
 * 3. Janela 24h de sessão para replies livres
 * 4. Opt-in explícito por número (LGPD)
 * 5. Rate limit por número + por WABA
 * 6. Fila com jitter (não burst)
 * 7. Circuit breaker em erro 131047 / quality rating drop
 * 8. Nunca bloquear UI do pipeline se o envio falhar
 */

export type WhatsAppSendRequest = {
  organizationId: string
  toE164: string
  templateName?: string
  body?: string
  clientId?: string
  projectId?: string
  idempotencyKey?: string
}

export type WhatsAppSendResult =
  | { ok: true; messageId: string }
  | { ok: false; error: string; retryable?: boolean }

export const WA_ANTIBAN = {
  maxPerMinute: 20,
  maxPerHour: 200,
  jitterMsMin: 800,
  jitterMsMax: 3500,
  maxRetries: 3,
} as const

export async function sendWhatsApp(
  _req: WhatsAppSendRequest,
): Promise<WhatsAppSendResult> {
  if (process.env.WHATSAPP_ENABLED !== "true") {
    return {
      ok: false,
      error: "WhatsApp desativado. Configure Cloud API + WHATSAPP_ENABLED=true (Épico D).",
    }
  }
  return { ok: false, error: "WhatsApp API ainda não plugada.", retryable: false }
}
