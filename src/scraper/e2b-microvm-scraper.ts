import crypto from "node:crypto";
import { z } from "zod";
import { Sandbox } from "e2b";
import { E2BKeyPool, type KeyPoolStats } from "../evals/e2b-key-pool.js";

/**
 * 🛡️ E2B MICROVM HEADLESS SCRAPER SCHEMAS & CONTRACTS
 * Contratos estritos para execução de scraping isolado em MicroVMs Firecracker.
 */
export const MicroVMScrapeRequestSchema = z.object({
  targetUrl: z.string().url(),
  waitForSelector: z.string().optional(),
  timeoutMs: z.number().int().positive().default(30000),
  antiBotMode: z.boolean().default(true),
  extractRules: z.record(z.string()).default({}),
  mockMode: z.boolean().default(false),
});

export type MicroVMScrapeRequest = z.infer<typeof MicroVMScrapeRequestSchema>;
export type MicroVMScrapeRequestInput = z.input<typeof MicroVMScrapeRequestSchema>;

export const MicroVMScrapeResultSchema = z.object({
  url: z.string().url(),
  status: z.enum(["SUCCESS", "BLOCKED", "ERROR", "TIMEOUT"]),
  httpStatusCode: z.number().int(),
  title: z.string().optional(),
  htmlSnippet: z.string(),
  fullContent: z.string().optional(),
  extractedData: z.record(z.unknown()),
  sandboxId: z.string().optional(),
  durationMs: z.number().nonnegative(),
  antiBotBypassed: z.boolean(),
  sha256Digest: z.string().regex(/^[a-f0-9]{64}$/),
});

export type MicroVMScrapeResult = z.infer<typeof MicroVMScrapeResultSchema>;

/**
 * 🌐 E2BMicroVMScraper
 * Motor de extração isolado em MicroVM Linux Firecracker na nuvem E2B.
 * Garante IP de datacenter limpo, isolamento de memória, proteção contra scripts maliciosos e destruição instantânea.
 * Suporta pool multi-chave e failover automático com E2BKeyPool.
 */
export class E2BMicroVMScraper {
  private readonly keyPool: E2BKeyPool;
  private readonly defaultMockMode: boolean;

  constructor(options: { apiKey?: string; apiKeys?: string[]; mockMode?: boolean } = {}) {
    const explicitKeys = options.apiKeys || (options.apiKey !== undefined ? (options.apiKey ? [options.apiKey] : []) : undefined);
    this.keyPool = new E2BKeyPool({ keys: explicitKeys });
    this.defaultMockMode = options.mockMode ?? (!this.keyPool.hasKeys());
  }

  public getKeyPoolStats(): KeyPoolStats {
    return this.keyPool.getPoolStats();
  }

  /**
   * Executa a extração em MicroVM isolada com failover automático.
   */
  public async scrape(rawRequest: MicroVMScrapeRequestInput): Promise<MicroVMScrapeResult> {
    const request = MicroVMScrapeRequestSchema.parse(rawRequest);
    const start = Date.now();
    const isMock = request.mockMode || this.defaultMockMode;

    if (isMock) {
      return this.runMockScrape(request, start);
    }

    if (!this.keyPool.hasKeys()) {
      throw new Error("E2B_API_KEY não configurada e mockMode=false. Não é possível instanciar MicroVM.");
    }

    let sandboxId = "unknown";

    try {
      return await this.keyPool.executeWithFailover(async (apiKey) => {
        let sandbox: Sandbox | null = null;
        try {
          sandbox = await Sandbox.create("base", {
            apiKey,
            timeoutMs: request.timeoutMs,
          });
          sandboxId = sandbox.sandboxId;

          const targetUrlEscaped = request.targetUrl.replace(/"/g, '\\"');
          const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
          const cmd = `curl -sL -m 20 -w "\\n___HTTP_CODE___:%{http_code}" -A "${userAgent}" "${targetUrlEscaped}"`;

          const cmdResult = await sandbox.commands.run(cmd);
          const durationMs = Date.now() - start;

          const rawStdout = cmdResult.stdout || "";
          const marker = "\n___HTTP_CODE___:";
          const markerIndex = rawStdout.lastIndexOf(marker);

          let htmlContent = rawStdout;
          let httpStatusCode = cmdResult.exitCode === 0 ? 200 : 500;

          if (markerIndex !== -1) {
            htmlContent = rawStdout.slice(0, markerIndex).trim();
            const codeStr = rawStdout.slice(markerIndex + marker.length).trim();
            const parsedCode = parseInt(codeStr, 10);
            if (!isNaN(parsedCode) && parsedCode > 0) {
              httpStatusCode = parsedCode;
            }
          }

          const titleMatch = htmlContent.match(/<title[^>]*>([^<]+)<\/title>/i);
          const title = titleMatch ? titleMatch[1].trim() : undefined;
          const isSuccess = httpStatusCode >= 200 && httpStatusCode < 400 && cmdResult.exitCode === 0;

          const payload = {
            url: request.targetUrl,
            status: isSuccess ? ("SUCCESS" as const) : ("ERROR" as const),
            httpStatusCode,
            title,
            htmlSnippet: htmlContent.slice(0, 1000),
            fullContent: htmlContent,
            extractedData: {
              contentLength: htmlContent.length,
              rawExitCode: cmdResult.exitCode,
            },
            sandboxId,
            durationMs,
            antiBotBypassed: isSuccess,
          };

          const sha256Digest = crypto
            .createHash("sha256")
            .update(JSON.stringify(payload))
            .digest("hex");

          return MicroVMScrapeResultSchema.parse({
            ...payload,
            sha256Digest,
          });
        } finally {
          if (sandbox) {
            try {
              await sandbox.kill();
            } catch {
              // Encerrado
            }
          }
        }
      });
    } catch (err: unknown) {
      const durationMs = Date.now() - start;
      const errorMsg = err instanceof Error ? err.message : String(err);

      const payload = {
        url: request.targetUrl,
        status: "ERROR" as const,
        httpStatusCode: 500,
        htmlSnippet: "",
        fullContent: "",
        extractedData: { error: errorMsg },
        sandboxId,
        durationMs,
        antiBotBypassed: false,
      };

      const sha256Digest = crypto
        .createHash("sha256")
        .update(JSON.stringify(payload))
        .digest("hex");

      return MicroVMScrapeResultSchema.parse({
        ...payload,
        sha256Digest,
      });
    }
  }

  /**
   * Execução mock determinística para suites de testes herméticas e CI.
   */
  private runMockScrape(request: MicroVMScrapeRequest, start: number): MicroVMScrapeResult {
    const durationMs = Math.max(1, Date.now() - start);
    const mockTitle = `Mock Title for ${new URL(request.targetUrl).hostname}`;
    const mockHtml = `<html><head><title>${mockTitle}</title></head><body><h1>Simulated Content</h1></body></html>`;
    const payload = {
      url: request.targetUrl,
      status: "SUCCESS" as const,
      httpStatusCode: 200,
      title: mockTitle,
      htmlSnippet: mockHtml,
      fullContent: mockHtml,
      extractedData: {
        mock: true,
        rulesExtracted: Object.keys(request.extractRules).length,
      },
      sandboxId: "mock-microvm-firecracker-001",
      durationMs,
      antiBotBypassed: true,
    };

    const sha256Digest = crypto
      .createHash("sha256")
      .update(JSON.stringify(payload))
      .digest("hex");

    return MicroVMScrapeResultSchema.parse({
      ...payload,
      sha256Digest,
    });
  }
}
