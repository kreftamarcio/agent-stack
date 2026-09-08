/**
 * Mailing Antiban — contrato de domínio (Épico C)
 *
 * Regras de ouro (Dev Senior Mailing):
 * 1. Domínio autenticado: SPF + DKIM + DMARC
 * 2. Warm-up gradual de volume (não estourar free tier Resend no dia 1)
 * 3. Opt-in / base legítima — zero purchased lists
 * 4. Throttle por domínio de destino (ex.: gmail.com)
 * 5. Bounce/complaint feedback loop → suspender envio
 * 6. Histórico completo em email_logs (quando schema for ativado)
 * 7. Templates React Email versionados
 * 8. Automação de e-mail NUNCA bloqueia mudança de stage no pipeline
 */

export type EmailSendRequest = {
  organizationId: string
  to: string
  subject: string
  html: string
  clientId?: string
  projectId?: string
  templateId?: string
  /** idempotency key para retries QStash */
  idempotencyKey?: string
}

export type EmailSendResult =
  | { ok: true; providerId: string }
  | { ok: false; error: string; retryable?: boolean }

/** Limites conservadores de warm-up (ajustar com domínio aquecido) */
export const EMAIL_ANTIBAN = {
  maxPerHour: 30,
  maxPerDay: 200,
  minSecondsBetweenSends: 8,
  gmailPerHourCap: 15,
} as const

export async function sendEmail(_req: EmailSendRequest): Promise<EmailSendResult> {
  if (process.env.EMAIL_ENABLED !== "true") {
    return {
      ok: false,
      error: "E-mail desativado. Configure RESEND_API_KEY + EMAIL_ENABLED=true (Épico C).",
    }
  }
  // TODO: Resend SDK
  return { ok: false, error: "Resend ainda não plugado.", retryable: false }
}
