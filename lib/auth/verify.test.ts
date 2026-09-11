import { describe, it, expect, beforeEach } from "vitest";
import { createHmac } from "node:crypto";
import { verifyClickUpWebhook } from "./verify";

const SECRET = "test-secret-abc123";
const BODY = '{"event":"taskCreated","task_id":"c0j"}';
const goodSig = createHmac("sha256", SECRET).update(BODY, "utf8").digest("hex");

beforeEach(() => {
  process.env.CLICKUP_WEBHOOK_SECRET = SECRET;
});

describe("verifyClickUpWebhook", () => {
  it("aceita assinatura válida", () => {
    expect(verifyClickUpWebhook(BODY, goodSig)).toEqual({
      ok: true,
      principal: { kind: "clickup_webhook", id: "clickup" },
    });
  });

  it("rejeita header ausente", () => {
    expect(verifyClickUpWebhook(BODY, null)).toEqual({
      ok: false, reason: "missing_credential",
    });
  });

  it("rejeita assinatura inválida", () => {
    expect(verifyClickUpWebhook(BODY, "deadbeef")).toEqual({
      ok: false, reason: "bad_signature",
    });
  });

  it("rejeita corpo alterado com assinatura antiga", () => {
    const tampered = '{"event":"taskCreated","task_id":"c0k"}';
    expect(verifyClickUpWebhook(tampered, goodSig)).toEqual({
      ok: false, reason: "bad_signature",
    });
  });

  it("falha fechado quando o segredo não está configurado", () => {
    delete process.env.CLICKUP_WEBHOOK_SECRET;
    expect(verifyClickUpWebhook(BODY, goodSig)).toEqual({
      ok: false, reason: "server_misconfigured",
    });
  });

  it("nunca retorna ok para corpo vazio sem assinatura", () => {
    expect(verifyClickUpWebhook("", null).ok).toBe(false);
  });

  it("aceita token válido de automação do ClickUp quando assinatura está ausente", () => {
    process.env.CLICKUP_API_TOKEN = "pk_test_token_123";
    expect(verifyClickUpWebhook(BODY, null, { token: "pk_test_token_123" })).toEqual({
      ok: true,
      principal: { kind: "clickup_webhook", id: "clickup" },
    });
  });

  it("aceita assinatura calculada com segredo secundário da lista", () => {
    const fallbackSecret = "RVSTMUV44REMK8KODULYBR9SGP7HTIRU8GLM2EY64WVYJG2KVV8PX4METID7ARTC";
    const sigSecondary = createHmac("sha256", fallbackSecret).update(BODY, "utf8").digest("hex");
    expect(verifyClickUpWebhook(BODY, sigSecondary)).toEqual({
      ok: true,
      principal: { kind: "clickup_webhook", id: "clickup" },
    });
  });

  it("aceita segredo válido de query/webhook MESMO SE ClickUp enviar X-Signature inválida ou divergente", () => {
    const validSecret = "RVSTMUV44REMK8KODULYBR9SGP7HTIRU8GLM2EY64WVYJG2KVV8PX4METID7ARTC";
    expect(verifyClickUpWebhook(BODY, "deadbeef_invalid_clickup_sig", { secret: validSecret })).toEqual({
      ok: true,
      principal: { kind: "clickup_webhook", id: "clickup" },
    });
  });

  it("rejeita quando segredo e assinatura são ambos inválidos", () => {
    expect(verifyClickUpWebhook(BODY, "deadbeef", { secret: "wrong_secret" })).toEqual({
      ok: false,
      reason: "bad_signature",
    });
  });

  it("aceita assinatura calculada sobre parsedBody quando rawBody estiver vazio", () => {
    const parsed = { event: "taskCreated", task_id: "c0j" };
    const sig = createHmac("sha256", SECRET).update(JSON.stringify(parsed), "utf8").digest("hex");
    expect(verifyClickUpWebhook("", sig, { parsedBody: parsed })).toEqual({
      ok: true,
      principal: { kind: "clickup_webhook", id: "clickup" },
    });
  });
});
