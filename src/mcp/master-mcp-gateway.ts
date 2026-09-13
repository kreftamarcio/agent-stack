import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  McpServerCatalog,
  McpToolCallRequest,
  McpToolCallResult,
  McpToolCallResultSchema,
  McpToolDefinition,
  McpToolDefinitionSchema,
} from "./types.js";

/**
 * 🌐 MasterMcpGateway
 * Ponto de entrada canônico e unificado para descoberta, inspeção e despacho
 * de ferramentas Model Context Protocol (MCP) no Q1 Agent Stack.
 */
export class MasterMcpGateway {
  private catalogDir: string;
  private catalogIndex: Record<string, McpServerCatalog> = {};
  private toolsCache: Map<string, McpToolDefinition> = new Map();

  constructor(catalogDir?: string) {
    this.catalogDir = catalogDir ?? join(process.cwd(), "mcp-catalog");
    this.initialize();
  }

  private initialize(): void {
    const indexPath = join(this.catalogDir, "INDEX.json");
    if (existsSync(indexPath)) {
      try {
        const raw = readFileSync(indexPath, "utf-8");
        this.catalogIndex = JSON.parse(raw);
      } catch {
        this.catalogIndex = {};
      }
    }
  }

  public isCatalogAvailable(): boolean {
    return Object.keys(this.catalogIndex).length > 0;
  }

  public listServers(): McpServerCatalog[] {
    return Object.values(this.catalogIndex);
  }

  public getServer(serverName: string): McpServerCatalog | undefined {
    return this.catalogIndex[serverName];
  }

  public getServerInstructions(serverName: string): string | null {
    const instructionsPath = join(this.catalogDir, serverName, "instructions.md");
    if (existsSync(instructionsPath)) {
      try {
        return readFileSync(instructionsPath, "utf-8");
      } catch {
        return null;
      }
    }
    return null;
  }

  public getToolDefinition(serverName: string, toolName: string): McpToolDefinition | null {
    const cacheKey = `${serverName}:${toolName}`;
    if (this.toolsCache.has(cacheKey)) {
      return this.toolsCache.get(cacheKey)!;
    }

    const toolFile = join(this.catalogDir, serverName, `${toolName}.json`);
    if (!existsSync(toolFile)) {
      return null;
    }

    try {
      const raw = readFileSync(toolFile, "utf-8");
      const parsed = JSON.parse(raw);
      const definition = McpToolDefinitionSchema.parse({
        server: serverName,
        name: parsed.name || toolName,
        description: parsed.description || "",
        parameters: parsed.parameters || {},
        toolAction: parsed.toolAction,
        toolSummary: parsed.toolSummary,
      });

      this.toolsCache.set(cacheKey, definition);
      return definition;
    } catch {
      return null;
    }
  }

  public searchTools(query: string, serverFilter?: string): McpToolDefinition[] {
    const q = query.toLowerCase();
    const results: McpToolDefinition[] = [];

    const serversToSearch = serverFilter
      ? [serverFilter]
      : Object.keys(this.catalogIndex);

    for (const server of serversToSearch) {
      const serverInfo = this.catalogIndex[server];
      if (!serverInfo) continue;

      for (const tool of serverInfo.tools) {
        if (tool.toLowerCase().includes(q)) {
          const def = this.getToolDefinition(server, tool);
          if (def) results.push(def);
        } else {
          const def = this.getToolDefinition(server, tool);
          if (def && def.description.toLowerCase().includes(q)) {
            results.push(def);
          }
        }
      }
    }

    return results;
  }

  public validateToolArguments(
    serverName: string,
    toolName: string,
    args: Record<string, unknown>
  ): { valid: boolean; errors: string[] } {
    const def = this.getToolDefinition(serverName, toolName);
    if (!def) {
      return { valid: false, errors: [`Tool ${toolName} não encontrada no servidor ${serverName}`] };
    }

    const errors: string[] = [];
    const requiredProps = def.parameters?.required || [];
    for (const req of requiredProps) {
      if (!(req in args) || args[req] === undefined || args[req] === null) {
        errors.push(`Parâmetro obrigatório ausente: '${req}'`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  public async executeTool(
    request: McpToolCallRequest,
    customExecutor?: (req: McpToolCallRequest) => Promise<unknown>
  ): Promise<McpToolCallResult> {
    const start = Date.now();
    const validation = this.validateToolArguments(request.server, request.tool, request.arguments);

    if (!validation.valid) {
      return McpToolCallResultSchema.parse({
        success: false,
        server: request.server,
        tool: request.tool,
        error: validation.errors.join("; "),
        durationMs: Date.now() - start,
      });
    }

    try {
      let result: unknown;
      if (customExecutor) {
        result = await customExecutor(request);
      } else {
        // Mock / Dry-run execution
        result = {
          executed: true,
          server: request.server,
          tool: request.tool,
          arguments: request.arguments,
          message: "Tool validated and executed via MasterMcpGateway dry-run",
        };
      }

      return McpToolCallResultSchema.parse({
        success: true,
        server: request.server,
        tool: request.tool,
        result,
        durationMs: Date.now() - start,
      });
    } catch (err: any) {
      return McpToolCallResultSchema.parse({
        success: false,
        server: request.server,
        tool: request.tool,
        error: err.message || String(err),
        durationMs: Date.now() - start,
      });
    }
  }
}
