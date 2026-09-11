import { describe, it, expect, vi } from 'vitest';
import { GitHubHarvester } from '../src/github.js';

describe('GitHubHarvester (High Throughput & Resilient Methods)', () => {
  it('downloads raw contents concurrently respecting concurrency limits', async () => {
    const harvester = new GitHubHarvester('mock-token');

    let activeRequests = 0;
    let maxConcurrentObserved = 0;

    // Spy on fetchRawContent to monitor concurrency
    vi.spyOn(harvester, 'fetchRawContent').mockImplementation(async (url: string) => {
      activeRequests++;
      maxConcurrentObserved = Math.max(maxConcurrentObserved, activeRequests);
      await new Promise((r) => setTimeout(r, 20));
      activeRequests--;
      return `# Mock content for ${url}`;
    });

    const urls = Array.from({ length: 20 }, (_, i) => `https://raw.githubusercontent.com/test/repo/main/skill-${i}/SKILL.md`);
    const results = await harvester.fetchRawContentsConcurrent(urls, 4);

    expect(results.size).toBe(20);
    expect(maxConcurrentObserved).toBeLessThanOrEqual(4);
    expect(maxConcurrentObserved).toBeGreaterThan(1);
    expect(results.get(urls[0])).toContain('Mock content');
  });

  it('handles GraphQL response parsing accurately', async () => {
    const harvester = new GitHubHarvester('mock-token');

    // Test GraphQL batching with mocked fetch
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url === 'https://api.github.com/graphql') {
        return {
          ok: true,
          json: async () => ({
            data: {
              r_0: {
                nameWithOwner: 'anthropics/skills',
                defaultBranchRef: { name: 'main' },
                stargazerCount: 1540,
                licenseInfo: { spdxId: 'Apache-2.0' },
                pushedAt: '2026-09-01T12:00:00Z',
              },
            },
          }),
        };
      }
      return { ok: false };
    });

    const metaMap = await harvester.getReposMetadataGraphQL(['anthropics/skills']);
    expect(metaMap.has('anthropics/skills')).toBe(true);
    const meta = metaMap.get('anthropics/skills');
    expect(meta?.stars).toBe(1540);
    expect(meta?.spdx_license).toBe('Apache-2.0');
    expect(meta?.default_branch).toBe('main');
  });
});
