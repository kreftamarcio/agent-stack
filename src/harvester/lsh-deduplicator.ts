import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { RejectedEntrySchema, type RejectedEntry } from './contracts.js';

export interface SkillMetadata {
  stars?: number;
  curationHits?: number;
  freshnessScore?: number;
  sourceRepo?: string;
  path?: string;
}

export interface DedupCheckResult {
  isDuplicate: boolean;
  duplicateOf?: string;
  similarity?: number;
  preservedTarget?: string;
  action: 'accept' | 'reject_duplicate' | 'replace_lower_authority';
}

/**
 * Deduplicador de Alta Dimensionalidade (MinHash LSH 128 Funções + 16 Bandas)
 * - Shingling n=3
 * - 128 funções de hashing lineares determinísticas
 * - 16 bandas com 8 linhas cada (LSH) para indexação O(1) de colisões
 * - Limiar de Jaccard >= 0.85
 * - Resolução de conflitos por Autoridade Algorítmica (stars * 0.4 + curationHits * 0.4 + freshness * 0.2)
 * - Expurgador de sufixos de hash pseudo-aleatórios
 */
export class LshDeduplicator {
  private readonly numPermutations = 128;
  private readonly numBands = 16;
  private readonly rowsPerBand = 8; // 16 * 8 = 128
  private readonly prime = 2147483647; // 2^31 - 1 (Mersenne prime)

  // Coeficientes a e b determinísticos pré-gerados
  private readonly hashCoefficientsA: number[];
  private readonly hashCoefficientsB: number[];

  // LSH Buckets: BandIndex -> BucketKey -> Set de SkillIDs
  private readonly lshBuckets: Map<number, Map<string, Set<string>>> = new Map();

  // Registro de assinaturas MinHash e Metadados por SkillID
  private readonly minHashes: Map<string, number[]> = new Map();
  private readonly metadataRegistry: Map<string, SkillMetadata> = new Map();
  private readonly registeredSlugs: Set<string> = new Set();

  private readonly rejectedFilePath: string;

  constructor(customRejectedPath?: string) {
    this.rejectedFilePath = customRejectedPath || path.resolve(process.cwd(), 'rejected.jsonl');

    // Inicializa coeficientes lineares
    this.hashCoefficientsA = new Array(this.numPermutations);
    this.hashCoefficientsB = new Array(this.numPermutations);

    for (let i = 0; i < this.numPermutations; i++) {
      this.hashCoefficientsA[i] = ((i + 1) * 10007 + 13) % (this.prime - 1) + 1;
      this.hashCoefficientsB[i] = ((i + 1) * 20011 + 37) % (this.prime - 1) + 1;
    }

    for (let b = 0; b < this.numBands; b++) {
      this.lshBuckets.set(b, new Map());
    }
  }

  /**
   * Expurgador de Cópias Hash:
   * Remove sufixos aleatórios comuns como `skill-b45d9f9` ou `agent-51d5ce165ece`
   */
  public normalizeSkillSlug(rawName: string): string {
    const slug = rawName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // Colapsa sufixos hexadecimais aleatórios de 6 a 16 caracteres
    return slug.replace(/-[0-9a-f]{6,16}$/i, '');
  }

  /**
   * Tokenização e Shingling de n-gramas (n=3)
   */
  public generateShingles(text: string, n = 3): string[] {
    const tokens = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 1);

    if (tokens.length < n) {
      return tokens.length > 0 ? [tokens.join(' ')] : ['empty'];
    }

    const shingles: string[] = [];
    for (let i = 0; i <= tokens.length - n; i++) {
      shingles.push(tokens.slice(i, i + n).join(' '));
    }
    return shingles;
  }

  /**
   * Projeta os shingles em uma assinatura MinHash de 128 dimensões
   */
  public computeMinHash(text: string): number[] {
    const shingles = this.generateShingles(text, 3);
    const signature = new Array(this.numPermutations).fill(Infinity);

    for (const shingle of shingles) {
      const baseHash = parseInt(
        createHash('sha256').update(shingle).digest('hex').substring(0, 8),
        16
      );

      for (let i = 0; i < this.numPermutations; i++) {
        const a = this.hashCoefficientsA[i];
        const b = this.hashCoefficientsB[i];
        const hashVal = (a * baseHash + b) % this.prime;
        if (hashVal < signature[i]) {
          signature[i] = hashVal;
        }
      }
    }

    return signature;
  }

  /**
   * Calcula similaridade de Jaccard exata sobre as assinaturas MinHash
   */
  public calculateJaccardSimilarity(sigA: number[], sigB: number[]): number {
    if (sigA.length !== sigB.length || sigA.length === 0) return 0;
    let matches = 0;
    for (let i = 0; i < sigA.length; i++) {
      if (sigA[i] === sigB[i]) {
        matches++;
      }
    }
    return matches / sigA.length;
  }

  /**
   * Calcula pontuação de autoridade algorítmica:
   * score = stars * 0.4 + curationHits * 0.4 + freshness * 0.2
   */
  public calculateAuthority(meta?: SkillMetadata): number {
    if (!meta) return 10;
    const stars = meta.stars ?? 0;
    const curationHits = meta.curationHits ?? 0;
    const freshness = meta.freshnessScore ?? 50;

    return stars * 0.4 + curationHits * 0.4 + freshness * 0.2;
  }

  /**
   * Adiciona assinatura aos buckets LSH particionados em 16 bandas
   */
  private indexInLsh(skillId: string, signature: number[]): void {
    for (let b = 0; b < this.numBands; b++) {
      const start = b * this.rowsPerBand;
      const end = start + this.rowsPerBand;
      const bandSubvector = signature.slice(start, end).join(',');
      const bucketKey = createHash('md5').update(bandSubvector).digest('hex');

      const bandMap = this.lshBuckets.get(b)!;
      let bucket = bandMap.get(bucketKey);
      if (!bucket) {
        bucket = new Set();
        bandMap.set(bucketKey, bucket);
      }
      bucket.add(skillId);
    }
  }

  /**
   * Busca candidatos a duplicata via bandas LSH
   */
  private findCandidateMatches(signature: number[]): Set<string> {
    const candidates = new Set<string>();

    for (let b = 0; b < this.numBands; b++) {
      const start = b * this.rowsPerBand;
      const end = start + this.rowsPerBand;
      const bandSubvector = signature.slice(start, end).join(',');
      const bucketKey = createHash('md5').update(bandSubvector).digest('hex');

      const bandMap = this.lshBuckets.get(b)!;
      const bucket = bandMap.get(bucketKey);
      if (bucket) {
        for (const id of bucket) {
          candidates.add(id);
        }
      }
    }

    return candidates;
  }

  /**
   * Avalia duplicidade com verificação LSH e resolução de autoridade
   */
  public checkAndRegister(
    skillId: string,
    content: string,
    meta?: SkillMetadata,
    threshold = 0.85
  ): DedupCheckResult {
    const normalizedSlug = this.normalizeSkillSlug(skillId);

    // 1. Verificação de colisão exata de slug
    if (this.registeredSlugs.has(normalizedSlug)) {
      const existingMeta = this.metadataRegistry.get(normalizedSlug);
      const currentAuth = this.calculateAuthority(meta);
      const existingAuth = this.calculateAuthority(existingMeta);

      if (currentAuth > existingAuth) {
        // Substitui pelo de maior autoridade
        this.metadataRegistry.set(normalizedSlug, meta || {});
        return {
          isDuplicate: false,
          preservedTarget: normalizedSlug,
          action: 'replace_lower_authority'
        };
      }

      this.logRejection(skillId, normalizedSlug, 1.0, meta);
      return {
        isDuplicate: true,
        duplicateOf: normalizedSlug,
        similarity: 1.0,
        action: 'reject_duplicate'
      };
    }

    // 2. Cálculo de MinHash e busca em LSH
    const signature = this.computeMinHash(content);
    const candidates = this.findCandidateMatches(signature);

    for (const candidateId of candidates) {
      const candidateSig = this.minHashes.get(candidateId);
      if (!candidateSig) continue;

      const sim = this.calculateJaccardSimilarity(signature, candidateSig);
      if (sim >= threshold) {
        const candidateMeta = this.metadataRegistry.get(candidateId);
        const currentAuth = this.calculateAuthority(meta);
        const candidateAuth = this.calculateAuthority(candidateMeta);

        if (currentAuth > candidateAuth) {
          // Candidato atual tem maior autoridade
          this.minHashes.set(normalizedSlug, signature);
          this.metadataRegistry.set(normalizedSlug, meta || {});
          this.indexInLsh(normalizedSlug, signature);
          this.registeredSlugs.add(normalizedSlug);

          return {
            isDuplicate: false,
            preservedTarget: normalizedSlug,
            similarity: sim,
            action: 'replace_lower_authority'
          };
        } else {
          // Preserva o existente
          this.logRejection(skillId, candidateId, sim, meta);
          return {
            isDuplicate: true,
            duplicateOf: candidateId,
            similarity: sim,
            action: 'reject_duplicate'
          };
        }
      }
    }

    // 3. Não é duplicata: Registra nos índices LSH
    this.minHashes.set(normalizedSlug, signature);
    this.metadataRegistry.set(normalizedSlug, meta || {});
    this.registeredSlugs.add(normalizedSlug);
    this.indexInLsh(normalizedSlug, signature);

    return {
      isDuplicate: false,
      preservedTarget: normalizedSlug,
      action: 'accept'
    };
  }

  private logRejection(
    candidateId: string,
    duplicateOf: string,
    similarity: number,
    meta?: SkillMetadata
  ): void {
    const entry: RejectedEntry = {
      candidateId,
      repo: meta?.sourceRepo,
      path: meta?.path,
      reason: 'duplicate_lsh',
      details: `Duplicata detectada via MinHash LSH de ${duplicateOf} (similaridade: ${(similarity * 100).toFixed(1)}%)`,
      timestamp: new Date().toISOString()
    };

    try {
      fs.appendFileSync(this.rejectedFilePath, JSON.stringify(entry) + '\n', 'utf8');
    } catch {
      // Ignora erro de I/O
    }
  }
}
