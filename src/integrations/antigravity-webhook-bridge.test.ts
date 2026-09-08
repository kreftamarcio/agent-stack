import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test, { describe } from "node:test";
import {
  AntigravityWebhookBridgeEngine,
  verifyClickUpSignature,
  verifyGitLabToken,
} from "./antigravity-webhook-bridge.js";

describe("Antigravity Webhook Bridge & Agent Automation Gateway", () => {
  const CLICKUP_SECRET = "KT5CPRWRTBX6IS6Z1B0XQQ6228GJUJFQD4KN56NFZ7CH11PUKCRCI4Q4I3XHK31Q";
  const GITLAB_SECRET = "q1_agent_stack_gitlab_secret_2026";

  const engine = new AntigravityWebhookBridgeEngine({
    clickupSecret: CLICKUP_SECRET,
    gitlabSecret: GITLAB_SECRET,
  });

  describe("Criptografia e Validação de Assinaturas", () => {
    test("deve validar assinatura HMAC-SHA256 correta do ClickUp", () => {
      const payload = JSON.stringify({ test: "data" });
      const signature = createHmac("sha256", CLICKUP_SECRET).update(payload, "utf8").digest("hex");
      assert.strictEqual(verifyClickUpSignature(payload, signature, CLICKUP_SECRET), true);
    });

    test("deve rejeitar assinatura adulterada ou secret incorreto", () => {
      const payload = JSON.stringify({ test: "data" });
      assert.strictEqual(verifyClickUpSignature(payload, "bad_signature", CLICKUP_SECRET), false);
      assert.strictEqual(verifyClickUpSignature(payload, "1234567890abcdef", CLICKUP_SECRET), false);
    });

    test("deve validar e rejeitar tokens de segurança do GitLab com timingSafeEqual", () => {
      assert.strictEqual(verifyGitLabToken(GITLAB_SECRET, GITLAB_SECRET), true);
      assert.strictEqual(verifyGitLabToken("wrong_token", GITLAB_SECRET), false);
      assert.strictEqual(verifyGitLabToken("", GITLAB_SECRET), false);
    });
  });

  describe("Processamento de Eventos ClickUp", () => {
    test("deve processar taskStatusUpdated para 'ready for development' e acionar TDD_VERIFICATION", async () => {
      const payload = {
        event: "taskStatusUpdated",
        task_id: "task_test_101",
        webhook_id: "wh_clickup_01",
        history_items: [
          {
            id: "hist_01",
            type: 1,
            date: "1788899000000",
            field: "status",
            user: { id: 222110487 },
            before: "backlog",
            after: "ready for development",
          },
        ],
      };
      const rawBody = JSON.stringify(payload);
      const signature = createHmac("sha256", CLICKUP_SECRET).update(rawBody, "utf8").digest("hex");

      const result = await engine.handleClickUpEvent(rawBody, signature);
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.action, "TDD_VERIFICATION");
      assert.strictEqual(result.taskId, "task_test_101");
      assert.ok(result.message.includes("ready for development"));
    });

    test("deve processar taskCommentPosted com menção '@antigravity' e acionar AUTONOMOUS_EXECUTION", async () => {
      const payload = {
        event: "taskCommentPosted",
        task_id: "task_test_102",
        webhook_id: "wh_clickup_02",
        history_items: [
          {
            id: "hist_02",
            type: 2,
            date: "1788899100000",
            field: "comment",
            user: { id: 222110487 },
            after: [{ text: "@antigravity execute os testes e valide o schema Zod" }],
          },
        ],
      };
      const rawBody = JSON.stringify(payload);
      const signature = createHmac("sha256", CLICKUP_SECRET).update(rawBody, "utf8").digest("hex");

      const result = await engine.handleClickUpEvent(rawBody, signature);
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.action, "AUTONOMOUS_EXECUTION");
      assert.strictEqual(result.taskId, "task_test_102");
    });

    test("deve garantir idempotência em eventos repetidos", async () => {
      const payload = {
        event: "taskStatusUpdated",
        task_id: "task_dedupe_01",
        webhook_id: "wh_clickup_03",
        history_items: [
          {
            id: "hist_03",
            type: 1,
            date: "1788899200000",
            field: "status",
            user: { id: 222110487 },
            after: "testing",
          },
        ],
      };
      const rawBody = JSON.stringify(payload);
      const signature = createHmac("sha256", CLICKUP_SECRET).update(rawBody, "utf8").digest("hex");

      const first = await engine.handleClickUpEvent(rawBody, signature);
      assert.strictEqual(first.action, "TDD_VERIFICATION");

      const second = await engine.handleClickUpEvent(rawBody, signature);
      assert.strictEqual(second.action, "PASS_THROUGH");
      assert.ok(second.message.includes("duplicado"));
    });
  });

  describe("Processamento de Eventos GitLab", () => {
    test("deve processar evento de push e acionar CODE_AUDIT", async () => {
      const payload = {
        object_kind: "push",
        ref: "refs/heads/main",
        project: {
          id: 86161811,
          name: "q1-agent-stack",
          web_url: "https://gitlab.com/Q1digital/q1-agent-stack",
        },
        commits: [
          {
            id: "0f686c7",
            message: "fix: strict zod registry with 3764 skills",
            author: { name: "antigravity", email: "antigravity@q1digital.com" },
          },
        ],
      };
      const rawBody = JSON.stringify(payload);
      const result = await engine.handleGitLabEvent(rawBody, GITLAB_SECRET);

      assert.strictEqual(result.success, true);
      assert.strictEqual(result.action, "CODE_AUDIT");
      assert.strictEqual(result.projectId, 86161811);
      assert.ok(result.message.includes("auditoria"));
    });

    test("deve rejeitar evento do GitLab com token inválido", async () => {
      const payload = {
        object_kind: "push",
        project: { id: 86237630, name: "q1", web_url: "https://gitlab.com" },
      };
      const result = await engine.handleGitLabEvent(JSON.stringify(payload), "bad_token");
      assert.strictEqual(result.success, false);
      assert.ok(result.message.includes("inválido"));
    });
  });
});
