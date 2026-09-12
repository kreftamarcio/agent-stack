import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ContentAddressedStorage } from '../src/storage.js';

describe('ContentAddressedStorage (Content-Addressed Immutability)', () => {
  const testDir = path.resolve(process.cwd(), 'tests/tmp-storage');

  beforeEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
    fs.mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('armazena conteúdo sob hash sha256 imutável e atualiza manifest.jsonl', () => {
    const storage = new ContentAddressedStorage(testDir);
    const content = '# Test Skill Content\nExecute with autonomy.';
    const meta = {
      url: 'https://raw.githubusercontent.com/test/repo/main/SKILL.md',
      host: 'github.com',
      status: 200,
      adapter: 'github',
    };

    const { sha256, filePath } = storage.saveRaw(content, meta);
    expect(fs.existsSync(filePath)).toBe(true);

    const retrieved = storage.readBlob(sha256);
    expect(retrieved).toBe(content);

    const manifest = storage.listManifest();
    expect(manifest.length).toBe(1);
    expect(manifest[0].sha256).toBe(sha256);
    expect(manifest[0].adapter).toBe('github');
  });

  it('não sobregrava blob existente garantindo invariante de imutabilidade H(s)', () => {
    const storage = new ContentAddressedStorage(testDir);
    const content = 'Identical content';
    const meta = {
      url: 'https://example.com/SKILL.md',
      host: 'example.com',
      status: 200,
      adapter: 'test',
    };

    const first = storage.saveRaw(content, meta);
    const second = storage.saveRaw(content, meta);

    expect(first.sha256).toBe(second.sha256);
    expect(first.filePath).toBe(second.filePath);
  });
});
