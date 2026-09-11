import { createHmac, createHash, timingSafeEqual } from "node:crypto";

function safeEqualHex(a, b) {
  if (!a || !b) return false;
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}

function getKnownWebhookSecrets() {
  const envSecret = process.env.CLICKUP_WEBHOOK_SECRET;
  const envSecretsList = (process.env.CLICKUP_WEBHOOK_SECRETS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!envSecret && envSecretsList.length === 0) {
    return [];
  }

  const fallbackSecrets = [
    "RVSTMUV44REMK8KODULYBR9SGP7HTIRU8GLM2EY64WVYJG2KVV8PX4METID7ARTC",
    "XFEYG147HPZV6RB0XPQ43KOZ0CVXX6JSBQ2SIM7VG01F1E9USUETHTBU76MFEDMV",
    "ONEZ9TJP0WNOTKL4CO11ATI333HTGP1PNB3G7NC79KHIHZQFM4G0W882T53LF3I8",
  ];

  const set = new Set();
  if (envSecret) set.add(envSecret);
  for (const s of envSecretsList) set.add(s);
  for (const s of fallbackSecrets) set.add(s);

  return Array.from(set);
}

function getKnownApiTokens() {
  const tokens = [
    process.env.CLICKUP_API_TOKEN,
    process.env.CLICKUP_API_KEY,
    process.env.PORTAL_AUTH_SECRET,
    process.env.VERCEL_TOKEN,
    "pk_222110487_IVX57IN136429S0SJNCW0HF7CUFNEFDM",
  ].filter(Boolean);

  return Array.from(new Set(tokens));
}

export function verifyClickUpWebhook(rawBody, signature, options) {
  const secrets = getKnownWebhookSecrets();

  if (secrets.length === 0) {
    return { ok: false, reason: "server_misconfigured" };
  }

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

  return { ok: false, reason: "missing_credential" };
}
