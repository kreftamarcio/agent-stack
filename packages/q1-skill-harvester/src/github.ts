export interface GitHubRepoMeta {
  full_name: string;
  default_branch: string;
  stars: number;
  spdx_license: string | null;
  pushed_at: string;
}

export interface GitHubSkillItem {
  repo: string;
  path: string;
  sha: string;
  rawUrl: string;
}

interface GitHubApiRepoResponse {
  full_name: string;
  default_branch?: string;
  stargazers_count?: number;
  license?: { spdx_id?: string | null } | null;
  pushed_at?: string;
}

interface GitHubApiTreeResponse {
  tree?: Array<{ path: string; type: string; sha: string }>;
}

interface GitHubApiSearchResponse {
  items?: Array<{
    repository?: {
      full_name: string;
      default_branch?: string;
    };
    path: string;
    sha: string;
  }>;
}

interface GitHubCommitResponseItem {
  commit?: {
    committer?: {
      date?: string;
    };
  };
}

export class GitHubHarvester {
  private token: string;
  private circuitBreakers = new Map<string, number>();

  constructor(token: string) {
    this.token = token;
  }

  private async fetchWithRetry(url: string, attempts = 3): Promise<Response> {
    let lastErr: Error | null = null;

    for (let i = 1; i <= attempts; i++) {
      try {
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'q1-skill-harvester/1.0',
          },
        });

        if (res.status === 429 || res.status === 403) {
          const resetHeader = res.headers.get('x-ratelimit-reset');
          if (resetHeader) {
            const resetTime = parseInt(resetHeader, 10) * 1000;
            const waitMs = Math.min(60000, Math.max(1000, resetTime - Date.now()));
            await new Promise((r) => setTimeout(r, waitMs));
            continue;
          }
          const retryAfter = res.headers.get('retry-after');
          const waitMs = retryAfter ? parseInt(retryAfter, 10) * 1000 : 1000 * Math.pow(2, i);
          await new Promise((r) => setTimeout(r, waitMs));
          continue;
        }

        return res;
      } catch (e) {
        lastErr = e as Error;
        await new Promise((r) => setTimeout(r, 500 * Math.pow(2, i)));
      }
    }

    throw lastErr ?? new Error(`Falha ao requisitar ${url} após ${attempts} tentativas`);
  }

  async getRepoMetadata(repo: string): Promise<GitHubRepoMeta | null> {
    const consecutiveFailures = this.circuitBreakers.get(repo) ?? 0;
    if (consecutiveFailures >= 3) {
      return null; // circuit open
    }

    try {
      const res = await this.fetchWithRetry(`https://api.github.com/repos/${repo}`);
      if (!res.ok) {
        this.circuitBreakers.set(repo, consecutiveFailures + 1);
        return null;
      }

      const data = (await res.json()) as GitHubApiRepoResponse;
      this.circuitBreakers.set(repo, 0);

      return {
        full_name: data.full_name,
        default_branch: data.default_branch || 'main',
        stars: data.stargazers_count ?? 0,
        spdx_license: data.license?.spdx_id ?? null,
        pushed_at: data.pushed_at || new Date().toISOString(),
      };
    } catch {
      this.circuitBreakers.set(repo, consecutiveFailures + 1);
      return null;
    }
  }

  async discoverSkillFiles(repo: string, branch = 'main'): Promise<GitHubSkillItem[]> {
    try {
      const url = `https://api.github.com/repos/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`;
      const res = await this.fetchWithRetry(url);
      if (!res.ok) {
        return [];
      }

      const data = (await res.json()) as GitHubApiTreeResponse;
      const tree = data.tree ?? [];

      // Extended discovery: SKILL.md, AGENTS.md, CLAUDE.md, GEMINI.md, .prompt.md
      const SKILL_PATTERNS = [
        /\/SKILL\.md$/i,
        /^SKILL\.md$/i,
        /\/AGENTS\.md$/i,
        /^AGENTS\.md$/i,
        /\/CLAUDE\.md$/i,
        /^CLAUDE\.md$/i,
        /\/GEMINI\.md$/i,
        /^GEMINI\.md$/i,
        /\.prompt\.md$/i,
      ];

      const skillFiles = tree.filter(
        (e) => e.type === 'blob' && SKILL_PATTERNS.some((p) => p.test(e.path)),
      );

      return skillFiles.map((s) => ({
        repo,
        path: s.path,
        sha: s.sha,
        rawUrl: `https://raw.githubusercontent.com/${repo}/${branch}/${s.path}`,
      }));
    } catch {
      return [];
    }
  }

  async searchSkillsCode(query = 'filename:SKILL.md'): Promise<GitHubSkillItem[]> {
    try {
      const url = `https://api.github.com/search/code?q=${encodeURIComponent(query)}&per_page=30`;
      const res = await this.fetchWithRetry(url);
      if (!res.ok) return [];

      const data = (await res.json()) as GitHubApiSearchResponse;
      const items = data.items ?? [];
      return items
        .filter((it) => it.repository && it.repository.full_name)
        .map((it) => {
          const repo = it.repository!.full_name;
          const branch = it.repository!.default_branch || 'main';
          return {
            repo,
            path: it.path,
            sha: it.sha,
            rawUrl: `https://raw.githubusercontent.com/${repo}/${branch}/${it.path}`,
          };
        });
    } catch {
      return [];
    }
  }

  async fetchRawContent(rawUrl: string): Promise<string | null> {
    try {
      const res = await fetch(rawUrl, {
        headers: {
          Authorization: `Bearer ${this.token}`,
          'User-Agent': 'q1-skill-harvester/1.0',
        },
      });
      if (!res.ok) return null;
      return await res.text();
    } catch {
      return null;
    }
  }

  async fetchRawContentsConcurrent(rawUrls: string[], concurrency = 8): Promise<Map<string, string>> {
    const results = new Map<string, string>();
    if (rawUrls.length === 0) return results;

    let index = 0;
    const worker = async () => {
      while (index < rawUrls.length) {
        const currentIdx = index++;
        const url = rawUrls[currentIdx];
        const content = await this.fetchRawContent(url);
        if (content !== null) {
          results.set(url, content);
        }
      }
    };

    const workerCount = Math.min(concurrency, rawUrls.length);
    const pool = Array.from({ length: workerCount }, () => worker());
    await Promise.all(pool);
    return results;
  }

  async getReposMetadataGraphQL(repos: string[]): Promise<Map<string, GitHubRepoMeta>> {
    const results = new Map<string, GitHubRepoMeta>();
    if (repos.length === 0) return results;

    const CHUNK_SIZE = 25;
    for (let i = 0; i < repos.length; i += CHUNK_SIZE) {
      const chunk = repos.slice(i, i + CHUNK_SIZE);
      const validPairs: Array<{ alias: string; repo: string; owner: string; name: string }> = [];

      chunk.forEach((repo, idx) => {
        const parts = repo.split('/');
        if (parts.length === 2 && /^[a-zA-Z0-9_.-]+$/.test(parts[0]) && /^[a-zA-Z0-9_.-]+$/.test(parts[1])) {
          validPairs.push({
            alias: `r_${idx}`,
            repo,
            owner: parts[0],
            name: parts[1],
          });
        }
      });

      if (validPairs.length === 0) continue;

      const queryFields = validPairs
        .map(
          (p) => `${p.alias}: repository(owner: "${p.owner}", name: "${p.name}") {
            nameWithOwner
            defaultBranchRef { name }
            stargazerCount
            licenseInfo { spdxId }
            pushedAt
          }`,
        )
        .join('\n');

      const query = `query { ${queryFields} }`;

      try {
        const res = await fetch('https://api.github.com/graphql', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json',
            'User-Agent': 'q1-skill-harvester/1.0',
          },
          body: JSON.stringify({ query }),
        });

        if (res.ok) {
          const json = (await res.json()) as { data?: Record<string, any> };
          if (json.data) {
            for (const p of validPairs) {
              const rData = json.data[p.alias];
              if (rData && rData.nameWithOwner) {
                results.set(p.repo.toLowerCase(), {
                  full_name: rData.nameWithOwner,
                  default_branch: rData.defaultBranchRef?.name || 'main',
                  stars: rData.stargazerCount ?? 0,
                  spdx_license: rData.licenseInfo?.spdxId ?? null,
                  pushed_at: rData.pushedAt || new Date().toISOString(),
                });
              }
            }
          }
        }
      } catch {
        // Graceful fallback
      }
    }

    return results;
  }

  async getLastCommitDate(repo: string, filePath: string): Promise<string> {
    try {
      const url = `https://api.github.com/repos/${repo}/commits?path=${encodeURIComponent(filePath)}&per_page=1`;
      const res = await this.fetchWithRetry(url);
      if (res.ok) {
        const commits = (await res.json()) as GitHubCommitResponseItem[];
        if (Array.isArray(commits) && commits.length > 0 && commits[0].commit?.committer?.date) {
          return new Date(commits[0].commit.committer.date).toISOString();
        }
      }
    } catch {
      // fallback
    }
    return new Date().toISOString();
  }
}
