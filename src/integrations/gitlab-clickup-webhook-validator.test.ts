import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Writable } from "node:stream";
import {
  CircuitBreaker,
  CircuitBreakerOpenError,
  GitLabClickUpWebhookValidator,
  GitLabHookEventSchema,
  StructuredLogger,
  ValidatorConfigSchema,
  WebhookValidationResultSchema,
} from "./gitlab-clickup-webhook-validator.js";

describe("GitLab <-> ClickUp Webhook Validator — Contratos & Schemas Zod", () => {
  it("deve validar um hook bruto do GitLab através do GitLabHookEventSchema", () => {
    const rawHook = {
      id: 88533130,
      url: "https://search.clickup-sg.com/webhooks/1005025660695643520/",
      push_events: true,
      tag_push_events: true,
      merge_requests_events: true,
      pipeline_events: true,
      enable_ssl_verification: true,
      alert_status: "executable",
      token_present: true,
      signing_token_present: true,
      project_id: 86161811,
    };

    const parsed = GitLabHookEventSchema.safeParse(rawHook);
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.id, 88533130);
      assert.equal(parsed.data.push_events, true);
      assert.equal(parsed.data.token_present, true);
    }
  });

  it("deve rejeitar WebhookValidationResult com enum inválido", () => {
    const invalidResult = {
      project: "86161811",
      hook_url: "https://search.clickup-sg.com/webhooks/123",
      ssl_enabled: true,
      secret_configured: true,
      events: ["push", "merge_request"],
      last_delivery_status: 200,
      last_triggered: new Date().toISOString(),
      ping_test: "invalid_status", // deve ser pass | fail
      overall: "healthy",
    };

    const parsed = WebhookValidationResultSchema.safeParse(invalidResult);
    assert.equal(parsed.success, false);
  });

  it("deve validar WebhookValidationResult válido estrito", () => {
    const validResult = {
      project: "86161811",
      hook_url: "https://search.clickup-sg.com/webhooks/123",
      ssl_enabled: true,
      secret_configured: true,
      events: ["push", "merge_request", "tag_push", "pipeline"],
      last_delivery_status: 200,
      last_triggered: "2026-09-07T12:00:00.000Z",
      ping_test: "pass" as const,
      overall: "healthy" as const,
    };

    const parsed = WebhookValidationResultSchema.safeParse(validResult);
    assert.equal(parsed.success, true);
  });

  it("deve validar configuração obrigatória no ValidatorConfigSchema", () => {
    const invalidConfig = {
      gitlabToken: "",
      projectIds: [],
    };
    const parsed = ValidatorConfigSchema.safeParse(invalidConfig);
    assert.equal(parsed.success, false);

    const validConfig = {
      gitlabToken: "glpat-mock-dummy-token",
      projectIds: ["86161811"],
    };
    const validParsed = ValidatorConfigSchema.safeParse(validConfig);
    assert.equal(validParsed.success, true);
    if (validParsed.success) {
      assert.equal(validParsed.data.timeoutMs, 5000);
      assert.equal(validParsed.data.maxFailures, 3);
    }
  });
});

describe("GitLab <-> ClickUp Webhook Validator — Circuit Breaker & Resiliência", () => {
  it("deve iniciar em estado CLOSED e transitar para OPEN após 3 falhas", () => {
    const breaker = new CircuitBreaker(3, 1000);
    assert.equal(breaker.getState(), "CLOSED");
    assert.equal(breaker.canExecute(), true);

    breaker.recordFailure();
    assert.equal(breaker.getFailures(), 1);
    assert.equal(breaker.getState(), "CLOSED");

    breaker.recordFailure();
    assert.equal(breaker.getFailures(), 2);
    assert.equal(breaker.getState(), "CLOSED");

    breaker.recordFailure();
    assert.equal(breaker.getFailures(), 3);
    assert.equal(breaker.getState(), "OPEN");
    assert.equal(breaker.canExecute(), false);
  });

  it("deve resetar o contador e voltar para CLOSED após sucesso", () => {
    const breaker = new CircuitBreaker(3, 1000);
    breaker.recordFailure();
    breaker.recordFailure();
    assert.equal(breaker.getFailures(), 2);

    breaker.recordSuccess();
    assert.equal(breaker.getFailures(), 0);
    assert.equal(breaker.getState(), "CLOSED");
    assert.equal(breaker.canExecute(), true);
  });
});

describe("GitLab <-> ClickUp Webhook Validator — Structured Logger", () => {
  it("deve emitir logs estruturados em JSON para o stream sem poluir stdout", () => {
    const logs: string[] = [];
    const customStream = new Writable({
      write(chunk, _encoding, callback) {
        logs.push(chunk.toString());
        callback();
      },
    });

    const logger = new StructuredLogger("TestComponent", customStream);
    logger.info("Teste de log estruturado", { projectId: "86161811" });

    assert.equal(logs.length, 1);
    const parsed = JSON.parse(logs[0].trim());
    assert.equal(parsed.component, "TestComponent");
    assert.equal(parsed.level, "INFO");
    assert.equal(parsed.message, "Teste de log estruturado");
    assert.equal(parsed.meta?.projectId, "86161811");
    assert.ok(parsed.timestamp);
  });
});

describe("GitLab <-> ClickUp Webhook Validator — Regras de Saúde (Overall Health)", () => {
  const validator = new GitLabClickUpWebhookValidator(
    {
      gitlabToken: "dummy-token",
      projectIds: ["86161811"],
    },
    { logger: new StructuredLogger("TestLogger", new Writable({ write: (_, __, cb) => cb() })) }
  );

  it("deve classificar como 'healthy' se ping passou, SSL ativo, secret configurado e delivery 200", () => {
    const health = validator.calculateOverallHealth({
      pingPass: true,
      sslEnabled: true,
      secretConfigured: true,
      deliveryStatus: 200,
      alertStatus: "executable",
    });
    assert.equal(health, "healthy");
  });

  it("deve classificar como 'degraded' se ping passou mas falta secret_token", () => {
    const health = validator.calculateOverallHealth({
      pingPass: true,
      sslEnabled: true,
      secretConfigured: false,
      deliveryStatus: 200,
      alertStatus: "executable",
    });
    assert.equal(health, "degraded");
  });

  it("deve classificar como 'degraded' se ping passou mas SSL desabilitado", () => {
    const health = validator.calculateOverallHealth({
      pingPass: true,
      sslEnabled: false,
      secretConfigured: true,
      deliveryStatus: 200,
      alertStatus: "executable",
    });
    assert.equal(health, "degraded");
  });

  it("deve classificar como 'degraded' se alert_status for 'temporarily_disabled'", () => {
    const health = validator.calculateOverallHealth({
      pingPass: true,
      sslEnabled: true,
      secretConfigured: true,
      deliveryStatus: 200,
      alertStatus: "temporarily_disabled",
    });
    assert.equal(health, "degraded");
  });

  it("deve classificar como 'broken' se ping_test falhar", () => {
    const health = validator.calculateOverallHealth({
      pingPass: false,
      sslEnabled: true,
      secretConfigured: true,
      deliveryStatus: 403,
      alertStatus: "executable",
    });
    assert.equal(health, "broken");
  });

  it("deve classificar como 'broken' se deliveryStatus for >= 400", () => {
    const health = validator.calculateOverallHealth({
      pingPass: true,
      sslEnabled: true,
      secretConfigured: true,
      deliveryStatus: 422,
      alertStatus: "executable",
    });
    assert.equal(health, "broken");
  });
});

describe("GitLab <-> ClickUp Webhook Validator — Fluxo Completo Mockado", () => {
  it("deve validar com sucesso hooks do ClickUp com mock HTTP", async () => {
    const mockHooks = [
      {
        id: 88533130,
        url: "https://search.clickup-sg.com/webhooks/1005025660695643520/",
        push_events: true,
        merge_requests_events: true,
        tag_push_events: true,
        pipeline_events: true,
        enable_ssl_verification: true,
        alert_status: "executable",
        token_present: true,
      },
      {
        id: 99999999,
        url: "https://slack.com/webhook/other",
        push_events: true,
      },
    ];

    const mockFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const urlStr = String(input);
      if (urlStr.includes("/hooks/") && urlStr.includes("/test/push_events")) {
        return new Response(JSON.stringify({ message: "Hook executed successfully: HTTP 200" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (urlStr.includes("/projects/86161811/hooks")) {
        return new Response(JSON.stringify(mockHooks), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("Not Found", { status: 404 });
    };

    const validator = new GitLabClickUpWebhookValidator(
      {
        gitlabToken: "glpat-mock-dummy-token",
        projectIds: ["86161811"],
      },
      {
        fetchFn: mockFetch as unknown as typeof fetch,
        logger: new StructuredLogger("MockLogger", new Writable({ write: (_, __, cb) => cb() })),
      }
    );

    const results = await validator.validateAll();
    assert.equal(results.length, 1);
    assert.equal(results[0].project, "86161811");
    assert.equal(results[0].hook_url, "https://search.clickup-sg.com/webhooks/1005025660695643520/");
    assert.equal(results[0].ssl_enabled, true);
    assert.equal(results[0].secret_configured, true);
    assert.deepEqual(results[0].events, ["push", "merge_request", "tag_push", "pipeline"]);
    assert.equal(results[0].ping_test, "pass");
    assert.equal(results[0].last_delivery_status, 200);
    assert.equal(results[0].overall, "healthy");
  });

  it("deve detectar 'broken' quando ping falha no endpoint ClickUp", async () => {
    const mockHooks = [
      {
        id: 88533130,
        url: "https://search.clickup-sg.com/webhooks/1005025660695643520/",
        push_events: true,
        enable_ssl_verification: true,
        token_present: true,
      },
    ];

    const mockFetch = async (input: RequestInfo | URL): Promise<Response> => {
      const urlStr = String(input);
      if (urlStr.includes("/test/push_events")) {
        return new Response(JSON.stringify({ message: "Invalid token" }), {
          status: 422,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify(mockHooks), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    const validator = new GitLabClickUpWebhookValidator(
      {
        gitlabToken: "glpat-mock-dummy-token",
        projectIds: ["86161811"],
      },
      {
        fetchFn: mockFetch as unknown as typeof fetch,
        logger: new StructuredLogger("MockLogger", new Writable({ write: (_, __, cb) => cb() })),
      }
    );

    const results = await validator.validateAll();
    assert.equal(results.length, 1);
    assert.equal(results[0].ping_test, "fail");
    assert.equal(results[0].last_delivery_status, 403);
    assert.equal(results[0].overall, "broken");
  });

  it("deve abrir o Circuit Breaker e bloquear a 4ª requisição após 3 falhas de servidor", async () => {
    let callCount = 0;
    const mockFetch = async (): Promise<Response> => {
      callCount++;
      return new Response("Internal Server Error", { status: 500 });
    };

    const breaker = new CircuitBreaker(3, 60000);
    const validator = new GitLabClickUpWebhookValidator(
      {
        gitlabToken: "glpat-mock-dummy-token",
        projectIds: ["86161811"],
      },
      {
        fetchFn: mockFetch as unknown as typeof fetch,
        circuitBreaker: breaker,
        logger: new StructuredLogger("MockLogger", new Writable({ write: (_, __, cb) => cb() })),
      }
    );

    // 1ª chamada: falha (status 500)
    await assert.rejects(async () => validator.getProjectHooks("86161811"));
    assert.equal(breaker.getFailures(), 1);

    // 2ª chamada: falha (status 500)
    await assert.rejects(async () => validator.getProjectHooks("86161811"));
    assert.equal(breaker.getFailures(), 2);

    // 3ª chamada: falha (status 500) -> abre o circuito
    await assert.rejects(async () => validator.getProjectHooks("86161811"));
    assert.equal(breaker.getFailures(), 3);
    assert.equal(breaker.getState(), "OPEN");

    // 4ª chamada: bloqueio imediato sem chamar a rede
    await assert.rejects(
      async () => validator.getProjectHooks("86161811"),
      CircuitBreakerOpenError
    );
    assert.equal(callCount, 3); // mockFetch não foi chamado na 4ª vez
  });
});
