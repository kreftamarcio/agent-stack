import { createHash } from 'node:crypto';

/**
 * Deduplicador de Alta Dimensionalidade (MinHash + SimHash)
 * Impede duplicações near-duplicate (Jaccard >= 0.85) e colapsa sufixos aleatórios.
 */
export class SkillDeduplicator {
  private readonly numPermutations = 128;
  private readonly seenMinHashes: Map<string, number[]> = new Map();
  private readonly seenSignatures: Set<string> = new Set();

  /**
   * Remove sufixos aleatórios de hash de nomes de skills
   * Ex: `credit-risk-eval-78a9c` -> `credit-risk-eval`
   */
  public normalizeSkillSlug(rawName: string): string {
    const slug = rawName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // Colapsa sufixos hexadecimais aleatórios comuns (ex: -a1b2c3d ou -51d5ce165ece)
    return slug.replace(/-[0-9a-f]{6,16}$/i, '');
  }

  /**
   * Tokeniza o texto em n-gramas de palavras
   */
  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2);
  }

  /**
   * Gera assinatura MinHash de 128 permutações
   */
  public generateMinHash(content: string): number[] {
    const tokens = this.tokenize(content);
    if (tokens.length === 0) return new Array(this.numPermutations).fill(0);

    const minHash = new Array(this.numPermutations).fill(Infinity);

    for (const token of tokens) {
      const baseHash = parseInt(
        createHash('sha256').update(token).digest('hex').substring(0, 8),
        16
      );

      for (let i = 0; i < this.numPermutations; i++) {
        // Funções de hashing lineares determinísticas: (a * hash + b) mod p
        const a = (i * 10007 + 3) & 0xffffffff;
        const b = (i * 20011 + 7) & 0xffffffff;
        const hashVal = Math.abs((a * baseHash + b) % 2147483647);
        if (hashVal < minHash[i]) {
          minHash[i] = hashVal;
        }
      }
    }

    return minHash;
  }

  /**
   * Calcula a similaridade aproximada de Jaccard entre duas assinaturas MinHash
   */
  public calculateJaccard(sigA: number[], sigB: number[]): number {
    if (sigA.length !== sigB.length || sigA.length === 0) return 0;
    let equalCount = 0;
    for (let i = 0; i < sigA.length; i++) {
      if (sigA[i] === sigB[i]) equalCount++;
    }
    return equalCount / sigA.length;
  }

  /**
   * Avalia se uma skill é clone ou near-duplicate (Jaccard >= 0.85)
   */
  public isDuplicate(skillId: string, content: string, threshold = 0.85): {
    isDuplicate: boolean;
    duplicateOf?: string;
    similarity?: number;
  } {
    const normalizedId = this.normalizeSkillSlug(skillId);
    if (this.seenSignatures.has(normalizedId)) {
      return { isDuplicate: true, duplicateOf: normalizedId, similarity: 1.0 };
    }

    const minHash = this.generateMinHash(content);

    for (const [existingId, existingHash] of this.seenMinHashes.entries()) {
      const sim = this.calculateJaccard(minHash, existingHash);
      if (sim >= threshold) {
        return { isDuplicate: true, duplicateOf: existingId, similarity: sim };
      }
    }

    // Registra como não-duplicada
    this.seenMinHashes.set(normalizedId, minHash);
    this.seenSignatures.add(normalizedId);
    return { isDuplicate: false };
  }
}
