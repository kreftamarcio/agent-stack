import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface StorageMetadata {
  url: string;
  host: string;
  status: number;
  adapter: string;
  queryId?: string;
  headersSubset?: Record<string, string>;
}

export interface ManifestEntry {
  sha256: string;
  url: string;
  host: string;
  fetchedAt: string;
  status: number;
  headers_subset: Record<string, string>;
  adapter: string;
  queryId?: string;
}

export class ContentAddressedStorage {
  private baseDir: string;
  private rawDir: string;
  private manifestPath: string;

  constructor(baseDir: string) {
    this.baseDir = baseDir;
    this.rawDir = path.join(baseDir, 'raw');
    this.manifestPath = path.join(baseDir, 'manifest.jsonl');
    fs.mkdirSync(this.rawDir, { recursive: true });
  }

  getRawDir(): string {
    return this.rawDir;
  }

  getManifestPath(): string {
    return this.manifestPath;
  }

  computeHash(content: string | Buffer): string {
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  saveRaw(content: string, meta: StorageMetadata): { sha256: string; filePath: string } {
    const sha256 = this.computeHash(content);
    const filePath = path.join(this.rawDir, sha256);

    // Immutable write: write only if not exists
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, content, 'utf8');
    }

    const entry: ManifestEntry = {
      sha256,
      url: meta.url,
      host: meta.host,
      fetchedAt: new Date().toISOString(),
      status: meta.status,
      headers_subset: meta.headersSubset ?? {},
      adapter: meta.adapter,
      queryId: meta.queryId,
    };

    fs.appendFileSync(this.manifestPath, JSON.stringify(entry) + '\n', 'utf8');

    return { sha256, filePath };
  }

  readBlob(sha256: string): string | null {
    const filePath = path.join(this.rawDir, sha256);
    if (!fs.existsSync(filePath)) return null;
    return fs.readFileSync(filePath, 'utf8');
  }

  listManifest(): ManifestEntry[] {
    if (!fs.existsSync(this.manifestPath)) return [];
    const lines = fs.readFileSync(this.manifestPath, 'utf8').split('\n').filter(Boolean);
    return lines.map((l) => JSON.parse(l) as ManifestEntry);
  }
}
