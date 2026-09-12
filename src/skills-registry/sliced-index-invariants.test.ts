import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../');
const INDEX_DIR = path.join(REPO_ROOT, '.agents/skills/index');
const MANIFEST_PATH = path.join(INDEX_DIR, 'MANIFEST.md');
const HUBS_PATH = path.join(INDEX_DIR, 'hubs.json');
const SKILLS_DIR = path.join(REPO_ROOT, '.agents/skills');

describe('Sliced Index & Manifest Invariants (PR B & PR C)', () => {
  it('MANIFEST.md deve existir e ter tamanho estritamente menor que 8 KB', () => {
    assert.ok(fs.existsSync(MANIFEST_PATH), 'MANIFEST.md deve existir');
    const stat = fs.statSync(MANIFEST_PATH);
    assert.ok(stat.size < 8 * 1024, `MANIFEST.md deve ter < 8KB (atual: ${stat.size} bytes)`);
  });

  it('MANIFEST.md deve conter cabeçalho com generatedAt, headSha e registryBytes', () => {
    const text = fs.readFileSync(MANIFEST_PATH, 'utf8');
    assert.match(text, /\*\*generatedAt:\*\*\s*\d{4}-\d{2}-\d{2}T/i, 'Deve conter generatedAt em ISO');
    assert.match(text, /\*\*headSha:\*\*\s*`[a-f0-9]+`/i, 'Deve conter headSha');
    assert.match(text, /\*\*registryBytes:\*\*\s*[\d,]+\s*bytes/i, 'Deve conter registryBytes');
  });

  it('MANIFEST.md deve conter a distinção de confiança sem números mentirosos', () => {
    const text = fs.readFileSync(MANIFEST_PATH, 'utf8');
    assert.match(text, /Apenas skills com status `validated` são consideradas aprovadas/i);
    assert.match(text, /qualquer outro status é classificado como rascunho/i);
  });

  it('hubs.json deve incluir todos os diretórios de hub do disco (excluindo index)', () => {
    assert.ok(fs.existsSync(HUBS_PATH), 'hubs.json deve existir');
    const hubs = JSON.parse(fs.readFileSync(HUBS_PATH, 'utf8'));

    const diskDirs = fs
      .readdirSync(SKILLS_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== 'index')
      .map((d) => d.name);

    assert.equal(hubs.length, diskDirs.length, 'Total de hubs no json deve ser igual aos diretórios no disco');

    const hubNamesInJson = new Set(hubs.map((h: any) => h.hub));
    for (const d of diskDirs) {
      assert.ok(hubNamesInJson.has(d), `Diretório de hub '${d}' deve estar presente no hubs.json`);
    }

    // index não pode aparecer como hub
    assert.ok(!hubNamesInJson.has('index'), "'index' não pode ser listado como hub");
  });

  it('cada hub em hubs.json deve ter campos obrigatórios e indexed: true|false', () => {
    const hubs = JSON.parse(fs.readFileSync(HUBS_PATH, 'utf8'));
    for (const h of hubs) {
      assert.ok(typeof h.hub === 'string', 'hub deve ser string');
      assert.ok(typeof h.totalModulos === 'number', 'totalModulos deve ser number');
      assert.ok(typeof h.totalValidated === 'number', 'totalValidated deve ser number');
      assert.ok(typeof h.indexed === 'boolean', 'indexed deve ser boolean');
      assert.ok(Array.isArray(h.domains), 'domains deve ser array');
      assert.ok(typeof h.byStatus === 'object', 'byStatus deve ser objeto');
    }
  });

  it('todos os shards em by-domain e by-status devem ter menos de 200 KB', () => {
    const domainFiles = fs.readdirSync(path.join(INDEX_DIR, 'by-domain'));
    for (const f of domainFiles) {
      const p = path.join(INDEX_DIR, 'by-domain', f);
      const stat = fs.statSync(p);
      assert.ok(stat.size < 200 * 1024, `Shard ${f} deve ter < 200KB (atual: ${stat.size} bytes)`);
    }

    const statusFiles = fs.readdirSync(path.join(INDEX_DIR, 'by-status'));
    for (const f of statusFiles) {
      const p = path.join(INDEX_DIR, 'by-status', f);
      const stat = fs.statSync(p);
      assert.ok(stat.size < 200 * 1024, `Shard ${f} deve ter < 200KB (atual: ${stat.size} bytes)`);
    }
  });
});
