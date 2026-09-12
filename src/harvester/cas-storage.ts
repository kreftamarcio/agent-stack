import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface CASWriteResult {
  sha256: string;
  filePath: string;
  isNew: boolean;
  sizeBytes: number;
}

/**
 * Content-Addressed Storage (CAS) Imutável
 * Garante que todo payload bruto extraído seja persistido em raw/<sha256(content)>
 * antes de qualquer operação de parsing, permitindo reprocessamento offline (--reparse)
 * com custo de rede estritamente nulo e zero consumo de quotas.
 */
export class CASStorage {
  private readonly rawDir: string;

  constructor(customRawDir?: string) {
    this.rawDir = customRawDir || path.resolve(process.cwd(), 'raw');
    this.ensureDirectory();
  }

  private ensureDirectory(): void {
    if (!fs.existsSync(this.rawDir)) {
      fs.mkdirSync(this.rawDir, { recursive: true });
    }
  }

  /**
   * Calcula o SHA-256 de um conteúdo textual ou binário
   */
  public computeSha256(content: string | Buffer): string {
    return createHash('sha256').update(content).digest('hex');
  }

  /**
   * Grava imutavelmente o payload bruto em raw/<sha256>
   */
  public save(content: string | Buffer): CASWriteResult {
    this.ensureDirectory();
    const sha256 = this.computeSha256(content);
    const filePath = path.join(this.rawDir, sha256);
    const exists = fs.existsSync(filePath);

    const buffer = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');

    if (!exists) {
      fs.writeFileSync(filePath, buffer);
    }

    return {
      sha256,
      filePath,
      isNew: !exists,
      sizeBytes: buffer.length
    };
  }

  /**
   * Lê um blob bruto a partir do seu hash SHA-256
   */
  public get(sha256: string): string | null {
    const filePath = path.join(this.rawDir, sha256);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    return fs.readFileSync(filePath, 'utf8');
  }

  /**
   * Verifica se o blob já existe no CAS
   */
  public has(sha256: string): boolean {
    const filePath = path.join(this.rawDir, sha256);
    return fs.existsSync(filePath);
  }

  /**
   * Lista todos os hashes disponíveis no CAS
   */
  public listAll(): string[] {
    this.ensureDirectory();
    return fs.readdirSync(this.rawDir).filter((file) => /^[0-9a-f]{64}$/i.test(file));
  }

  /**
   * Executa reprocessamento offline de todos os blobs do CAS
   * Permite reparar e re-validar pipelines inteiros sem nenhuma chamada de rede
   */
  public async reparseAll(
    callback: (sha256: string, content: string) => Promise<void> | void
  ): Promise<{ total: number; processed: number; failed: number }> {
    const hashes = this.listAll();
    let processed = 0;
    let failed = 0;

    for (const sha of hashes) {
      const content = this.get(sha);
      if (!content) continue;

      try {
        await callback(sha, content);
        processed++;
      } catch {
        failed++;
      }
    }

    return { total: hashes.length, processed, failed };
  }
}
