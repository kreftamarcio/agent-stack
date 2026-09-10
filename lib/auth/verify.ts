import { createHmac, createHash, timingSafeEqual } from "node:crypto";

export type Principal = {
  kind: "clickup_webhook";
  id: string;
};

export type AuthFailure =
  | "missing_credential"
  | "bad_signature"
  | "server_misconfigured";

// União discriminada: não existe estado "meio autenticado".
// Quem consome é obrigado a tratar o caso de falha pelo tipo.
export type AuthResult =
  | { ok: true; principal: Principal }
  | { ok: false; reason: AuthFailure };

// Hash antes de comparar iguala o comprimento das entradas, então
// timingSafeEqual nunca lança por tamanho diferente e o length da
// assinatura recebida não vaza por timing.
function safeEqualHex(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Verifica o header X-Signature de um webhook do ClickUp.
 *
 * @param rawBody corpo BRUTO da requisição, exatamente como recebido.
 *   JSON.parse seguido de re-stringify altera os bytes e quebra o HMAC
 *   de forma silenciosa. Nunca passe objeto serializado de novo.
 * @param signature valor do header X-Signature, ou null se ausente.
 */
export function verifyClickUpWebhook(
  rawBody: string,
  signature: string | null,
): AuthResult {
  const secret = process.env.CLICKUP_WEBHOOK_SECRET;

  // Segredo ausente é falha de servidor, nunca "liberado".
  // Fail-closed: sem material para verificar, não se afirma identidade.
  if (!secret) return { ok: false, reason: "server_misconfigured" };
  if (!signature) return { ok: false, reason: "missing_credential" };

  const expected = createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  return safeEqualHex(signature, expected)
    ? { ok: true, principal: { kind: "clickup_webhook", id: "clickup" } }
    : { ok: false, reason: "bad_signature" };
}
