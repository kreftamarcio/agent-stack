/**
 * GitHub Topics Discovery
 *
 * Uses GitHub REST API to search repositories by topic tags,
 * unlocking the large surface of repos tagged with `agent-skills`,
 * `claude-skills`, `ai-agent`, `llm-agent`, etc.
 *
 * Invariants:
 * - Circuit breaker per topic (maxAttempts = 3)
 * - Automatic pagination (up to 3 pages per topic)
 * - Rate-limit-aware with retry
 */

export interface TopicDiscoveryResult {
  repos: string[];
  totalApiCalls: number;
}

interface GitHubSearchRepoItem {
  full_name: string;
  stargazers_count?: number;
  default_branch?: string;
  pushed_at?: string;
}

interface GitHubSearchReposResponse {
  total_count?: number;
  items?: GitHubSearchRepoItem[];
}

export class GitHubTopicsDiscovery {
  private token: string;
  private failures = new Map<string, number>();
  private maxAttempts = 3;
  private apiCalls = 0;

  constructor(token: string) {
    this.token = token;
  }

  getApiCalls(): number {
    return this.apiCalls;
  }

  async discoverByTopics(topics: string[]): Promise<TopicDiscoveryResult> {
    const allRepos = new Set<string>();

    for (const topic of topics) {
      const failures = this.failures.get(topic) ?? 0;
      if (failures >= this.maxAttempts) continue;

      try {
        const repos = await this.searchByTopic(topic);
        for (const r of repos) {
          allRepos.add(r);
        }
        console.log(`[TOPICS] Topic "${topic}" → ${repos.length} repos encontrados`);
      } catch {
        this.failures.set(topic, failures + 1);
      }
    }

    return {
      repos: Array.from(allRepos),
      totalApiCalls: this.apiCalls,
    };
  }

  async discoverByQueryTerms(queryTerms: string[]): Promise<TopicDiscoveryResult> {
    const allRepos = new Set<string>();

    for (const term of queryTerms) {
      const failures = this.failures.get(term) ?? 0;
      if (failures >= this.maxAttempts) continue;

      try {
        const repos = await this.searchRepositories(term);
        for (const r of repos) {
          allRepos.add(r);
        }
        console.log(`[QUERY] "${term}" → ${repos.length} repos encontrados`);
      } catch {
        this.failures.set(term, failures + 1);
      }
    }

    return {
      repos: Array.from(allRepos),
      totalApiCalls: this.apiCalls,
    };
  }

  private async searchByTopic(topic: string, maxPages = 3): Promise<string[]> {
    const repos: string[] = [];

    for (let page = 1; page <= maxPages; page++) {
      const url = `https://api.github.com/search/repositories?q=topic:${encodeURIComponent(topic)}&sort=stars&order=desc&per_page=30&page=${page}`;
      const data = await this.fetchWithRetry(url);
      if (!data || !data.items || data.items.length === 0) break;

      for (const item of data.items) {
        if (item.full_name) {
          repos.push(item.full_name);
        }
      }

      this.apiCalls++;

      // If fewer results than requested, no more pages
      if (data.items.length < 30) break;
    }

    return repos;
  }

  private async searchRepositories(query: string, maxPages = 2): Promise<string[]> {
    const repos: string[] = [];

    for (let page = 1; page <= maxPages; page++) {
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=30&page=${page}`;
      const data = await this.fetchWithRetry(url);
      if (!data || !data.items || data.items.length === 0) break;

      for (const item of data.items) {
        if (item.full_name) {
          repos.push(item.full_name);
        }
      }

      this.apiCalls++;

      if (data.items.length < 30) break;
    }

    return repos;
  }

  private async fetchWithRetry(url: string, attempts = 3): Promise<GitHubSearchReposResponse | null> {
    for (let i = 1; i <= attempts; i++) {
      try {
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'q1-skill-harvester/2.0',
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
          await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, i)));
          continue;
        }

        if (!res.ok) return null;

        return (await res.json()) as GitHubSearchReposResponse;
      } catch {
        await new Promise((r) => setTimeout(r, 500 * Math.pow(2, i)));
      }
    }

    return null;
  }
}
