import { z } from "zod";

export const ZyteEngineConfigSchema = z.object({
  apiKey: z.string().optional(),
  timeoutMs: z.number().int().default(20000),
});

export type ZyteEngineConfig = z.infer<typeof ZyteEngineConfigSchema>;

export class ZyteEngine {
  private apiKey: string | undefined;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.SHUB_APIKEY || process.env.ZYTE_API_KEY || "d7450898b8964e1c820b61b0fbcd87a6";
  }

  public async fetchViaZyte(url: string): Promise<string | null> {
    if (!this.apiKey) return null;

    const endpoint = "https://api.zyte.com/v1/extract";
    const authHeader = `Basic ${Buffer.from(`${this.apiKey}:`).toString("base64")}`;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);

      const res = await fetch(endpoint, {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          url,
          httpResponseBody: true,
        }),
      });
      clearTimeout(timer);

      if (!res.ok) return null;

      const data = (await res.json()) as any;
      if (data.httpResponseBody) {
        return Buffer.from(data.httpResponseBody, "base64").toString("utf-8");
      }
      return null;
    } catch {
      return null;
    }
  }

  public isConfigured(): boolean {
    return Boolean(this.apiKey);
  }
}
