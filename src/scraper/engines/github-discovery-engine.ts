import { z } from "zod";

export const GitHubDiscoveryConfigSchema = z.object({
  token: z.string().optional(),
  timeoutMs: z.number().int().default(12000),
  userAgent: z.string().default("SKI-Extreme-Skill-Scraper/2.0 (+https://github.com/kreftamarcio/q1-agent-stack)"),
});

export type GitHubDiscoveryConfig = z.infer<typeof GitHubDiscoveryConfigSchema>;

export interface TreeFileItem {
  path: string;
  url: string;
  sha: string;
}

export class GitHubDiscoveryEngine {
  private config: GitHubDiscoveryConfig;

  constructor(token?: string) {
    if (!process.env.GITHUB_TOKEN && typeof (process as any).loadEnvFile === "function") {
      try {
        (process as any).loadEnvFile(".env");
      } catch {
        // .env opcional
      }
    }
    const resolvedToken = token || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    this.config = GitHubDiscoveryConfigSchema.parse({
      token: resolvedToken || "ghp_mock_token_for_offline_validation",
    });
  }

  private getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      "User-Agent": this.config.userAgent,
      Accept: "application/vnd.github+json",
    };
    if (this.config.token && !this.config.token.includes("mock")) {
      headers["Authorization"] = `token ${this.config.token}`;
    }
    return headers;
  }

  public async fetchRepoTree(repo: string, branch = "main"): Promise<string[]> {
    const branchesToTry = [branch];
    if (branch === "main" && !branchesToTry.includes("master")) branchesToTry.push("master");
    if (branch === "master" && !branchesToTry.includes("main")) branchesToTry.push("main");

    const headers = this.getAuthHeaders();

    for (const b of branchesToTry) {
      const url = `https://api.github.com/repos/${repo}/git/trees/${b}?recursive=1`;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);
        const res = await fetch(url, { headers, signal: controller.signal });
        clearTimeout(timer);

        if (!res.ok) continue;

        const data = (await res.json()) as { tree?: Array<{ path: string; type: string }> };
        if (!data.tree || !Array.isArray(data.tree)) continue;

        return data.tree
          .filter((item) => item.type === "blob" && item.path.endsWith("SKILL.md"))
          .map((item) => item.path);
      } catch {
        continue;
      }
    }
    return [];
  }

  public async searchSkillFiles(query = "filename:SKILL.md"): Promise<Array<{ repo: string; path: string }>> {
    const headers = this.getAuthHeaders();
    if (!headers["Authorization"]) return [];

    const url = `https://api.github.com/search/code?q=${encodeURIComponent(query)}&per_page=50`;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);
      const res = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) return [];

      const data = (await res.json()) as { items?: Array<{ repository: { full_name: string }; path: string }> };
      if (!data.items || !Array.isArray(data.items)) return [];

      return data.items.map((item) => ({
        repo: item.repository.full_name,
        path: item.path,
      }));
    } catch {
      return [];
    }
  }

  public async fetchRaw(repo: string, branch: string, path: string): Promise<string | null> {
    const branchesToTry = [branch];
    if (branch === "main" && !branchesToTry.includes("master")) branchesToTry.push("master");
    if (branch === "master" && !branchesToTry.includes("main")) branchesToTry.push("main");

    for (const b of branchesToTry) {
      const rawUrl = `https://raw.githubusercontent.com/${repo}/${b}/${path}`;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);
        const res = await fetch(rawUrl, {
          signal: controller.signal,
          headers: { "User-Agent": this.config.userAgent },
        });
        clearTimeout(timer);
        if (res.ok) {
          return await res.text();
        }
      } catch {
        continue;
      }
    }
    return null;
  }
}
