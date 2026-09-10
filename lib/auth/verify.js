import { createHmac, createHash, timingSafeEqual } from "node:crypto";

function safeEqualHex(a, b) {
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}

export function verifyClickUpWebhook(rawBody, signature) {
  const secret = process.env.CLICKUP_WEBHOOK_SECRET;

  if (!secret) return { ok: false, reason: "server_misconfigured" };
  if (!signature) return { ok: false, reason: "missing_credential" };

  const expected = createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  return safeEqualHex(signature, expected)
    ? { ok: true, principal: { kind: "clickup_webhook", id: "clickup" } }
    : { ok: false, reason: "bad_signature" };
}
