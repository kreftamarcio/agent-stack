/**
 * Awesome List Recursive Crawler
 *
 * Extracts GitHub repository links from curated "awesome" lists (README.md),
 * enabling Level 2+ discovery of skills buried in transitive links.
 *
 * Invariants:
 * - maxDepth = 2 (prevents runaway recursion)
 * - Circuit breaker per URL (maxAttempts = 3)
 * - Dedup via visited set
 */

export interface AwesomeCrawlResult {
  repos: string[];
  awesomeListsCrawled: number;
  depth: number;
}

interface CrawlQueueItem {
  url: string;
  depth: number;
}

const GITHUB_REPO_REGEX = /github\.com\/([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)/g;

export class AwesomeListCrawler {
  private token: string;
  private visited = new Set<string>();
  private failures = new Map<string, number>();
  private maxDepth: number;
  private maxAttempts = 3;

  constructor(token: string, maxDepth = 2) {
    this.token = token;
    this.maxDepth = maxDepth;
  }

  async crawl(seedUrls: string[]): Promise<AwesomeCrawlResult> {
    const allRepos = new Set<string>();
    let awesomeListsCrawled = 0;
    let maxDepthReached = 0;

    const queue: CrawlQueueItem[] = seedUrls.map((url) => ({
      url: this.normalizeRepoUrl(url),
      depth: 0,
    }));

    while (queue.length > 0) {
      const item = queue.shift()!;

      if (item.depth > this.maxDepth) continue;
      if (this.visited.has(item.url)) continue;
      this.visited.add(item.url);

      const failures = this.failures.get(item.url) ?? 0;
      if (failures >= this.maxAttempts) continue;

      const repoMatch = item.url.match(/github\.com\/([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)/);
      if (!repoMatch) continue;

      const repo = repoMatch[1].replace(/\.git$/, '');

      try {
        const readmeContent = await this.fetchReadme(repo);
        if (!readmeContent) {
          this.failures.set(item.url, failures + 1);
          continue;
        }

        awesomeListsCrawled++;
        maxDepthReached = Math.max(maxDepthReached, item.depth);

        // Extract all GitHub repo links from README
        const extractedRepos = this.extractGitHubRepos(readmeContent);
        for (const r of extractedRepos) {
          allRepos.add(r);

          // Check if this might be another awesome list (heuristic)
          if (
            item.depth < this.maxDepth &&
            (r.toLowerCase().includes('awesome') ||
              readmeContent.toLowerCase().includes('curated list'))
          ) {
            const childUrl = `https://github.com/${r}`;
            if (!this.visited.has(childUrl)) {
              queue.push({ url: childUrl, depth: item.depth + 1 });
            }
          }
        }

        console.log(
          `[AWESOME] Depth ${item.depth}: ${repo} → ${extractedRepos.length} repos extraídos`,
        );
      } catch {
        this.failures.set(item.url, failures + 1);
      }
    }

    return {
      repos: Array.from(allRepos),
      awesomeListsCrawled,
      depth: maxDepthReached,
    };
  }

  private normalizeRepoUrl(url: string): string {
    return url.replace(/\/$/, '').replace(/\.git$/, '');
  }

  private extractGitHubRepos(content: string): string[] {
    const repos = new Set<string>();
    let match: RegExpExecArray | null;
    const regex = new RegExp(GITHUB_REPO_REGEX.source, 'g');

    while ((match = regex.exec(content)) !== null) {
      const repo = match[1].replace(/\.git$/, '').replace(/\/$/, '');
      // Filter out non-repo paths (issues, pulls, etc.)
      if (
        !repo.includes('/issues') &&
        !repo.includes('/pull') &&
        !repo.includes('/blob') &&
        !repo.includes('/tree') &&
        !repo.includes('/commit') &&
        !repo.includes('/releases') &&
        !repo.includes('/actions') &&
        repo.split('/').length === 2
      ) {
        repos.add(repo);
      }
    }

    return Array.from(repos);
  }

  private async fetchReadme(repo: string): Promise<string | null> {
    try {
      const res = await fetch(
        `https://raw.githubusercontent.com/${repo}/HEAD/README.md`,
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            'User-Agent': 'q1-skill-harvester/2.0',
          },
        },
      );
      if (res.ok) return await res.text();

      // Fallback: try main branch
      const res2 = await fetch(
        `https://raw.githubusercontent.com/${repo}/main/README.md`,
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            'User-Agent': 'q1-skill-harvester/2.0',
          },
        },
      );
      if (res2.ok) return await res2.text();

      return null;
    } catch {
      return null;
    }
  }
}
