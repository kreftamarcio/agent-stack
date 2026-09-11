import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ClickUpBrainSyncEngine,
  ClickUpSyncConfigSchema,
  ClickUpSyncResultSchema,
  createSafeMarkdownChunks,
} from "./clickup-brain-sync.js";

describe("ClickUp Brain Sync — Schemas & Contratos", () => {
  it("deve validar uma configuração válida com valores padrão", () => {
    const config = ClickUpSyncConfigSchema.parse({
      clickupApiKey: "pk_test_12345",
    });

    assert.equal(config.clickupApiKey, "pk_test_12345");
    assert.equal(config.workspaceId, "90182843468");
    assert.equal(config.listId, "1101030000000390");
    assert.equal(config.maxChunkSize, 30000);
    assert.equal(config.dryRun, false);
  });

  it("deve rejeitar configuração sem API Key", () => {
    assert.throws(() => {
      ClickUpSyncConfigSchema.parse({});
    });
  });

  it("deve rejeitar campos desconhecidos sob schema strict", () => {
    assert.throws(() => {
      ClickUpSyncConfigSchema.parse({
        clickupApiKey: "pk_test_123",
        extraFieldInjected: true,
      });
    });
  });

  it("deve validar o schema de resultado estrito", () => {
    const validResult = {
      success: true,
      workspaceId: "90182843468",
      skillsCount: 59,
      chunksCount: 2,
      docSynced: true,
      taskSynced: true,
      durationMs: 450,
      timestamp: new Date().toISOString(),
    };

    const parsed = ClickUpSyncResultSchema.parse(validResult);
    assert.equal(parsed.success, true);
    assert.equal(parsed.skillsCount, 59);
  });
});

describe("ClickUp Brain Sync — Chunking Seguro de Markdown", () => {
  it("deve manter texto pequeno em um único chunk", () => {
    const text = "Linha 1\nLinha 2\nLinha 3";
    const chunks = createSafeMarkdownChunks(text, 100);
    assert.equal(chunks.length, 1);
    assert.equal(chunks[0], text);
  });

  it("não deve quebrar blocos de código com cercas (```)", () => {
    const codeBlock = "```ts\nconst x = 1;\nconst y = 2;\n```";
    const longPrefix = "a".repeat(50);
    const text = `${longPrefix}\n${codeBlock}\n${longPrefix}`;
    // Chunk size 60 forçaria quebra se não protegesse fence
    const chunks = createSafeMarkdownChunks(text, 60);

    // O bloco de código inteiro deve estar contido sem cisão interna
    const codeInsideChunks = chunks.filter((c) => c.includes("const x = 1;"));
    assert.equal(codeInsideChunks.length, 1);
    assert.ok(codeInsideChunks[0].includes("```ts"));
    assert.ok(codeInsideChunks[0].includes("```"));
  });

  it("não deve quebrar linhas de tabelas markdown", () => {
    const table = "| Col 1 | Col 2 |\n|---|---|\n| Val 1 | Val 2 |";
    const text = `Inicio\n${table}\nFim`;
    const chunks = createSafeMarkdownChunks(text, 50);

    const tableInsideChunks = chunks.filter((c) => c.includes("| Val 1 |"));
    assert.equal(tableInsideChunks.length, 1);
  });
});

describe("ClickUp Brain Sync — Motor de Execução e Validação", () => {
  it("deve validar o registry local e retornar a quantidade de skills", () => {
    const engine = new ClickUpBrainSyncEngine({
      clickupApiKey: "pk_dummy_test",
      dryRun: true,
    });

    const count = engine.validateLocalRegistry();
    assert.ok(count >= 32, `Deveria ter pelo menos 32 skills, obteve ${count}`);
  });

  it("deve compilar ou garantir o brain pack em dist/clickup-brain-pack.md", () => {
    const engine = new ClickUpBrainSyncEngine({
      clickupApiKey: "pk_dummy_test",
      dryRun: true,
    });

    const content = engine.ensureBrainPack();
    assert.ok(content.length > 50);
    assert.ok(content.includes("Q1 AGENT STACK"));
  });

  it("deve executar sincronização completa em modo dryRun com sucesso", async () => {
    const engine = new ClickUpBrainSyncEngine({
      clickupApiKey: "pk_dummy_test",
      dryRun: true,
    });

    const result = await engine.executeSync();
    assert.equal(result.success, true);
    assert.ok(result.skillsCount >= 32);
    assert.ok(result.chunksCount >= 1);
    assert.equal(result.docSynced, true);
  });

  it("deve executar com mock HTTP simulando a API do ClickUp", async () => {
    let putCalled = 0;
    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      if (url.includes("/api/v2/team")) {
        return new Response(JSON.stringify({ teams: [{ id: "90182843468", name: "Q1" }] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/pages/")) {
        putCalled++;
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("Not found", { status: 404 });
    };

    const engine = new ClickUpBrainSyncEngine(
      {
        clickupApiKey: "pk_valid_mock",
        dryRun: false,
        rateLimitDelayMs: 0,
      },
      { fetchImpl: mockFetch },
    );

    const result = await engine.executeSync();
    assert.equal(result.success, true);
    assert.ok(putCalled >= 1);
  });

  it("deve falhar de forma limpa quando a API do ClickUp retorna erro 401", async () => {
    const mockFetch: typeof fetch = async () => {
      return new Response(JSON.stringify({ err: "Token invalid", ECODE: "OAUTH_017" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    };

    const engine = new ClickUpBrainSyncEngine(
      {
        clickupApiKey: "pk_invalid",
        dryRun: false,
        maxAttempts: 1,
      },
      { fetchImpl: mockFetch },
    );

    const result = await engine.executeSync();
    assert.equal(result.success, false);
    assert.ok(result.error?.includes("ClickUp API respondeu com status 401"));
  });
});
