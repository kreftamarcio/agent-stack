import { z } from "zod";

export const GitHubDiscoveryConfigSchema = z.object({
  token: z.string().optional(),
  timeoutMs: z.number().int().default(12000),
  userAgent: z.string().default("SKI-Extreme-Skill-Scraper/2.0 (+https://github.com/sheenabrantleybfl8f-png/ski)"),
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
    this.config = GitHubDiscoveryConfigSchema.parse({
      token: token || process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "ghp_mock_token_for_offline_validation",
    });
  }

  public async fetchRepoTree(repo: string, branch = "main"): Promise<string[]> {
    const url = `https://api.github.com/repos/${repo}/git/trees/${branch}?recursive=1`;
    const headers: Record<string, string> = {
      "User-Agent": this.config.userAgent,
      Accept: "application/vnd.github+json",
    };
    if (this.config.token) {
      headers["Authorization"] = `token ${this.config.token}`;
    }

    try {
      const res = await fetch(url, { headers });
      if (!res.ok) {
        return [];
      }

      const data = (await res.json()) as { tree?: Array<{ path: string; type: string }> };
      if (!data.tree || !Array.isArray(data.tree)) return [];

      return data.tree
        .filter((item) => item.type === "blob" && item.path.endsWith("SKILL.md"))
        .map((item) => item.path);
    } catch {
      return [];
    }
  }

  public async searchSkillFiles(query = "filename:SKILL.md"): Promise<Array<{ repo: string; path: string }>> {
    if (!this.config.token) return [];

    const url = `https://api.github.com/search/code?q=${encodeURIComponent(query)}&per_page=30`;
    const headers: Record<string, string> = {
      "User-Agent": this.config.userAgent,
      Authorization: `token ${this.config.token}`,
      Accept: "application/vnd.github+json",
    };

    try {
      const res = await fetch(url, { headers });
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
    const rawUrl = `https://raw.githubusercontent.com/${repo}/${branch}/${path}`;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);
      const res = await fetch(rawUrl, {
        signal: controller.signal,
        headers: { "User-Agent": this.config.userAgent },
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      return await res.text();
    } catch {
      return null;
    }
  }
}
