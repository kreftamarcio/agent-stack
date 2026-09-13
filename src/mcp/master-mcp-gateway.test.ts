import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MasterMcpGateway } from "./master-mcp-gateway.js";

describe("🌐 MasterMcpGateway — Global MCP Tool Router", () => {
  const gateway = new MasterMcpGateway();

  it("deve carregar o catálogo de servidores MCP ativos com sucesso", () => {
    assert.equal(gateway.isCatalogAvailable(), true);
    const servers = gateway.listServers();
    assert.ok(servers.length >= 10, `Deve listar pelo menos 10 servidores (encontrados: ${servers.length})`);

    const serverNames = servers.map((s) => s.name);
    assert.ok(serverNames.includes("cloudflare"));
    assert.ok(serverNames.includes("clickup"));
    assert.ok(serverNames.includes("github"));
    assert.ok(serverNames.includes("gitlab"));
    assert.ok(serverNames.includes("context7"));
  });

  it("deve recuperar definições de ferramentas específicas com schema tipado", () => {
    const d1Query = gateway.getToolDefinition("cloudflare", "d1_query");
    assert.ok(d1Query, "Tool d1_query deve existir no servidor cloudflare");
    assert.equal(d1Query?.server, "cloudflare");
    assert.equal(d1Query?.name, "d1_query");
    assert.ok(d1Query?.description.length > 10);
    assert.ok(d1Query?.parameters?.required.includes("query") || d1Query?.parameters?.required.includes("database_id"));

    const clickupTask = gateway.getToolDefinition("clickup", "clickup_create_task");
    assert.ok(clickupTask, "Tool clickup_create_task deve existir no servidor clickup");
    assert.equal(clickupTask?.server, "clickup");
  });

  it("deve buscar ferramentas em todo o catálogo por palavra-chave", () => {
    const searchResults = gateway.searchTools("scrape");
    assert.ok(searchResults.length > 0, "Deve encontrar ferramentas relacionadas a 'scrape'");

    const searchCrawl = gateway.searchTools("crawl");
    assert.ok(searchCrawl.length > 0, "Deve encontrar ferramentas relacionadas a 'crawl'");
  });

  it("deve validar argumentos contra o schema da ferramenta", () => {
    // Falha por falta de argumento obrigatório
    const validationFail = gateway.validateToolArguments("cloudflare", "d1_query", {});
    assert.equal(validationFail.valid, false);
    assert.ok(validationFail.errors.length > 0);

    // Sucesso com argumentos preenchidos
    const validationOk = gateway.validateToolArguments("cloudflare", "d1_query", {
      databaseId: "test-db-123",
      query: "SELECT 1;",
    });
    assert.equal(validationOk.valid, true);
  });

  it("deve executar ferramenta via dry-run com cálculo de duração", async () => {
    const result = await gateway.executeTool({
      server: "cloudflare",
      tool: "d1_query",
      arguments: {
        databaseId: "test-db-123",
        query: "SELECT 1;",
      },
    });

    assert.equal(result.success, true);
    assert.equal(result.server, "cloudflare");
    assert.equal(result.tool, "d1_query");
    assert.ok(result.durationMs >= 0);
  });
});
