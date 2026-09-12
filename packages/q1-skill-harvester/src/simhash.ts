import crypto from 'node:crypto';

export function tokenHash64(token: string): bigint {
  const hash = crypto.createHash('sha256').update(token).digest();
  return hash.readBigInt64BE(0);
}

export function computeSimHash64(text: string): bigint {
  const tokens = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  if (tokens.length === 0) {
    return 0n;
  }

  const v = new Array(64).fill(0);

  for (const token of tokens) {
    const h = tokenHash64(token);
    for (let i = 0; i < 64; i++) {
      const bit = (h >> BigInt(i)) & 1n;
      if (bit === 1n) {
        v[i] += 1;
      } else {
        v[i] -= 1;
      }
    }
  }

  let fingerprint = 0n;
  for (let i = 0; i < 64; i++) {
    if (v[i] > 0) {
      fingerprint |= 1n << BigInt(i);
    }
  }

  return fingerprint;
}

export function hammingDistance64(a: bigint, b: bigint): number {
  let x = a ^ b;
  let count = 0;
  while (x !== 0n) {
    count += Number(x & 1n);
    x >>= 1n;
  }
  return count;
}

export function computeSimilarity(textA: string, textB: string): number {
  const hA = computeSimHash64(textA);
  const hB = computeSimHash64(textB);
  const dist = hammingDistance64(hA, hB);
  return 1 - dist / 64;
}

/**
 * MinHash signature generator for document fingerprinting (Jaccard similarity approximation)
 */
export function computeMinHash(text: string, numHashes = 16): number[] {
  const tokens = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  if (tokens.length === 0) {
    return new Array(numHashes).fill(0);
  }

  const minHashes = new Array(numHashes).fill(Number.MAX_SAFE_INTEGER);

  // Deterministic hash seeds
  for (let i = 0; i < numHashes; i++) {
    const a = (i * 10007 + 3) & 0x7fffffff;
    const b = (i * 20011 + 7) & 0x7fffffff;

    for (const token of tokens) {
      // 32-bit FNV-1a hash
      let h = 2166136261;
      for (let j = 0; j < token.length; j++) {
        h ^= token.charCodeAt(j);
        h = Math.imul(h, 16777619);
      }
      const hashVal = Math.abs((a * h + b) % 2147483647);
      if (hashVal < minHashes[i]) {
        minHashes[i] = hashVal;
      }
    }
  }

  return minHashes;
}
