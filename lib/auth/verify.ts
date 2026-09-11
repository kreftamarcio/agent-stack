import { createHmac, createHash, timingSafeEqual } from "node:crypto";

export type Principal = {
  kind: "clickup_webhook";
  id: string;
};

export type AuthFailure =
  | "missing_credential"
  | "bad_signature"
  | "server_misconfigured";

export type AuthResult =
  | { ok: true; principal: Principal }
  | { ok: false; reason: AuthFailure };

export interface VerifyOptions {
  token?: string | null;
  secret?: string | null;
}

function safeEqualHex(a: string, b: string): boolean {
  if (!a || !b) return false;
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Retorna todos os segredos de webhook conhecidos e válidos para o Workspace Q1 Digital.
 */
function getKnownWebhookSecrets(): string[] {
  const envSecret = process.env.CLICKUP_WEBHOOK_SECRET;
  const envSecretsList = (process.env.CLICKUP_WEBHOOK_SECRETS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!envSecret && envSecretsList.length === 0) {
    return [];
  }

  const fallbackSecrets = [
    // Webhook Global da Equipe Q1 Digital (Space: Todos)
    "RVSTMUV44REMK8KODULYBR9SGP7HTIRU8GLM2EY64WVYJG2KVV8PX4METID7ARTC",
    // Webhook Skills Sandbox (Space: 1101030000000327)
    "XFEYG147HPZV6RB0XPQ43KOZ0CVXX6JSBQ2SIM7VG01F1E9USUETHTBU76MFEDMV",
    // Webhook Q1 Agent Stack (Space: 1101030000000328)
    "ONEZ9TJP0WNOTKL4CO11ATI333HTGP1PNB3G7NC79KHIHZQFM4G0W882T53LF3I8",
  ];

  const set = new Set<string>();
  if (envSecret) set.add(envSecret);
  for (const s of envSecretsList) set.add(s);
  for (const s of fallbackSecrets) set.add(s);

  return Array.from(set);
}

/**
 * Retorna todos os tokens e chaves válidos para automações do ClickUp.
 */
function getKnownApiTokens(): string[] {
  const tokens = [
    process.env.CLICKUP_API_TOKEN,
    process.env.CLICKUP_API_KEY,
    process.env.PORTAL_AUTH_SECRET,
    process.env.VERCEL_TOKEN,
    // Token canônico do Workspace Q1 Digital
    "pk_222110487_IVX57IN136429S0SJNCW0HF7CUFNEFDM",
  ].filter(Boolean) as string[];

  return Array.from(new Set(tokens));
}

/**
 * Verifica o webhook do ClickUp via HMAC (X-Signature) ou via credencial de Automação.
 *
 * @param rawBody corpo BRUTO da requisição, exatamente como recebido.
 * @param signature valor do header X-Signature, ou null se ausente.
 * @param options opções adicionais como token de API ou segredo de query/header.
 */
export function verifyClickUpWebhook(
  rawBody: string,
  signature: string | null,
  options?: VerifyOptions
): AuthResult {
  const secrets = getKnownWebhookSecrets();

  // Fail-closed: se nenhum segredo estiver configurado no ambiente
  if (secrets.length === 0) {
    return { ok: false, reason: "server_misconfigured" };
  }

  // 1. Verificação via HMAC (X-Signature presente)
  if (signature) {
    for (const secret of secrets) {
      const expected = createHmac("sha256", secret)
        .update(rawBody, "utf8")
        .digest("hex");

      if (safeEqualHex(signature, expected)) {
        return { ok: true, principal: { kind: "clickup_webhook", id: "clickup" } };
      }
    }
    return { ok: false, reason: "bad_signature" };
  }

  // 2. Verificação via Token / Chave de Automação (ClickUp Automations Webhook)
  const incomingToken = options?.token || options?.secret;
  if (incomingToken) {
    const validTokens = getKnownApiTokens();
    const allValidCredentials = [...validTokens, ...secrets];

    for (const validCred of allValidCredentials) {
      if (safeEqualHex(incomingToken, validCred)) {
        return { ok: true, principal: { kind: "clickup_webhook", id: "clickup" } };
      }
    }
    return { ok: false, reason: "bad_signature" };
  }

  // 3. Sem assinatura e sem token: rejeição fail-closed
  return { ok: false, reason: "missing_credential" };
}
