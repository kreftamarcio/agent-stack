import { computeSimHash64, hammingDistance64 } from './simhash.js';

export interface DedupCandidate {
  id: string;
  name: string;
  bodyText: string;
  score: number;
  simhash?: bigint;
}

export interface DedupResult<T extends DedupCandidate> {
  canonical: T[];
  duplicates: Array<{
    item: T;
    duplicateOfId: string;
    similarity: number;
  }>;
}

export function deduplicateSkills<T extends DedupCandidate>(candidates: T[], threshold = 0.85): DedupResult<T> {
  // Pre-calculate SimHash once per item to avoid O(N^2) re-tokenization
  const itemsWithHash = candidates.map((item) => ({
    ...item,
    simhash: item.simhash ?? computeSimHash64(item.bodyText),
  }));

  // Sort descending by score to ensure higher score becomes canonical
  const sorted = [...itemsWithHash].sort((a, b) => b.score - a.score);
  const canonical: typeof sorted = [];
  const duplicates: Array<{ item: T; duplicateOfId: string; similarity: number }> = [];

  for (const item of sorted) {
    const normName = item.name.trim().toLowerCase().replace(/[-_]/g, ' ');
    let matchedCanonical: (typeof sorted)[0] | null = null;
    let highestSim = 0;

    for (const c of canonical) {
      const cNormName = c.name.trim().toLowerCase().replace(/[-_]/g, ' ');
      if (normName === cNormName) {
        matchedCanonical = c;
        highestSim = 1.0;
        break;
      }

      const dist = hammingDistance64(item.simhash, c.simhash);
      const sim = 1 - dist / 64;

      if (sim >= threshold) {
        matchedCanonical = c;
        highestSim = Math.max(highestSim, sim);
        break;
      }
    }

    if (matchedCanonical) {
      duplicates.push({
        item,
        duplicateOfId: matchedCanonical.id,
        similarity: highestSim,
      });
    } else {
      canonical.push(item);
    }
  }

  return { canonical, duplicates };
}
