import { readdirSync, statSync, readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from "node:fs";
import { join } from "node:path";

const MCP_SOURCE_DIR = "/home/marcio/.gemini/antigravity-ide/mcp";
const MCP_TARGET_DIR = join(process.cwd(), "mcp-catalog");

interface McpToolInfo {
  server: string;
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

interface McpServerSummary {
  name: string;
  toolCount: number;
  hasInstructions: boolean;
  tools: string[];
}

export function extractMcpEcosystem() {
  if (!existsSync(MCP_SOURCE_DIR)) {
    throw new Error(`MCP source directory not found: ${MCP_SOURCE_DIR}`);
  }

  if (!existsSync(MCP_TARGET_DIR)) {
    mkdirSync(MCP_TARGET_DIR, { recursive: true });
  }

  const servers = readdirSync(MCP_SOURCE_DIR).filter((f) => {
    const full = join(MCP_SOURCE_DIR, f);
    return statSync(full).isDirectory();
  });

  const catalogIndex: Record<string, McpServerSummary> = {};
  const allTools: McpToolInfo[] = [];
  let totalTools = 0;

  for (const server of servers) {
    const serverSrcDir = join(MCP_SOURCE_DIR, server);
    const serverTargetDir = join(MCP_TARGET_DIR, server);

    if (!existsSync(serverTargetDir)) {
      mkdirSync(serverTargetDir, { recursive: true });
    }

    const files = readdirSync(serverSrcDir);
    const serverTools: string[] = [];
    let hasInstructions = false;

    for (const file of files) {
      const srcFile = join(serverSrcDir, file);
      const targetFile = join(serverTargetDir, file);

      if (file.endsWith(".json")) {
        try {
          const content = readFileSync(srcFile, "utf-8");
          const parsed = JSON.parse(content);
          serverTools.push(parsed.name || file.replace(".json", ""));
          allTools.push({
            server,
            name: parsed.name || file.replace(".json", ""),
            description: parsed.description || "",
            parameters: parsed.parameters || {},
          });
          totalTools++;
          copyFileSync(srcFile, targetFile);
        } catch {
          // ignore corrupted
        }
      } else if (file === "instructions.md") {
        hasInstructions = true;
        copyFileSync(srcFile, targetFile);
      }
    }

    catalogIndex[server] = {
      name: server,
      toolCount: serverTools.length,
      hasInstructions,
      tools: serverTools.sort(),
    };
  }

  // Grava INDEX.json
  writeFileSync(join(MCP_TARGET_DIR, "INDEX.json"), JSON.stringify(catalogIndex, null, 2), "utf-8");

  // Grava MANIFEST.md
  let manifest = `# 🌐 Q1 Agent Stack — Master MCP & API Catalog\n\n`;
  manifest += `Este diretório centraliza o catálogo completo de ferramentas **Model Context Protocol (MCP)** e APIs integradas ao Q1 Agent Stack.\n\n`;
  manifest += `### 📊 Métricas Consolidadas\n`;
  manifest += `- **Total de Servidores MCP Ativos:** ${servers.length}\n`;
  manifest += `- **Total de Ferramentas Catalogadas:** ${totalTools}\n`;
  manifest += `- **Última Atualização:** ${new Date().toISOString()}\n\n`;
  manifest += `### 🛠️ Servidores & Ferramentas\n\n`;
  manifest += `| Servidor MCP | Ferramentas | Descrição Principal | Instruções |\n`;
  manifest += `| :--- | :--- | :--- | :--- |\n`;

  const descriptions: Record<string, string> = {
    clickup: "Gestão completa de tarefas, documentos, canais de chat, sprints e automações corporativas",
    "clickup-local-readonly": "Cache local de alta velocidade, health checks e cruzamento de tarefas com ClickUp Brain",
    cloudflare: "Infraestrutura edge global: Workers, D1 SQLite, KV, R2 Storage, Queues, Workflows e IA",
    context7: "Resolução de bibliotecas e busca em documentações oficiais atualizadas em tempo real",
    crawlforge: "Extração avançada, web scraping stealth, geração de LLMs.txt e pesquisa profunda",
    firecrawl: "Extração profunda via Firecrawl v1/v2",
    "firecrawl-mcp": "Suíte Firecrawl v2: scrape, crawl assíncrono, map de sitemaps e busca em papers científicos",
    "gemini-api-docs": "Documentação e SDKs oficiais dos modelos Google Gemini e Gemma",
    github: "Gestão completa de repositórios, commits, branches, issues, pull requests e buscas de código",
    gitlab: "Governança enterprise: pipelines CI/CD, MRs, branches protegidas e catálogo de componentes CI",
    hyperagent: "Orquestração de threads de agentes, aprovações de execução e fluxos multi-agente",
    linear: "Gestão de issues de engenharia de produto, ciclos, projetos e times",
    tavily: "Motor de busca inteligente otimizado para factualidade e agentes autônomos",
  };

  for (const server of Object.keys(catalogIndex).sort()) {
    const item = catalogIndex[server];
    const desc = descriptions[server] || "Servidor de integração e ferramentas MCP";
    manifest += `| **\`${server}\`** | **${item.toolCount}** | ${desc} | ${item.hasInstructions ? "✅ Sim" : "—"} |\n`;
  }

  manifest += `\n\n## 📋 Detalhamento das Ferramentas por Servidor\n\n`;
  for (const server of Object.keys(catalogIndex).sort()) {
    const item = catalogIndex[server];
    manifest += `### 🔹 ${server.toUpperCase()} (${item.toolCount} ferramentas)\n\n`;
    manifest += `<details>\n<summary>Clique para ver as ${item.toolCount} ferramentas disponíveis</summary>\n\n`;
    manifest += item.tools.map((t) => `- \`${t}\``).join("\n");
    manifest += `\n\n</details>\n\n`;
  }

  writeFileSync(join(MCP_TARGET_DIR, "MANIFEST.md"), manifest, "utf-8");
  console.log(`✅ Extração concluída com sucesso: ${servers.length} servidores, ${totalTools} ferramentas em mcp-catalog/`);
}

extractMcpEcosystem();
