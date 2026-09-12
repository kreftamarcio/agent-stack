import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../');
const DUPLICATES_PATH = path.join(REPO_ROOT, '.agents/skills/index/duplicates.json');
const DEDUP_PLAN_PATH = path.join(REPO_ROOT, 'docs/DEDUP_REMOVAL_PLAN.md');

describe('Deduplication Audit Invariants (PR D)', () => {
  it('duplicates.json deve existir e conter estrutura [{ canonico, duplicatas, hashCompartilhado }]', () => {
    assert.ok(fs.existsSync(DUPLICATES_PATH), 'duplicates.json deve existir');
    const list = JSON.parse(fs.readFileSync(DUPLICATES_PATH, 'utf8'));
    assert.ok(Array.isArray(list), 'duplicates.json deve ser uma lista');
    assert.ok(list.length > 0, 'Deve conter grupos de duplicatas identificadas');

    for (const g of list) {
      assert.ok(typeof g.canonico === 'string', 'canonico deve ser string');
      assert.ok(Array.isArray(g.duplicatas), 'duplicatas deve ser array');
      assert.ok(g.duplicatas.length >= 1, 'duplicatas deve ter ao menos 1 item');
      assert.ok(typeof g.hashCompartilhado === 'string', 'hashCompartilhado deve ser string');
      assert.equal(g.hashCompartilhado.length, 64, 'hashCompartilhado deve ser SHA-256 (64 hex)');
    }
  });

  it('o canônico eleito deve ser sempre o caminho sem sufixo hash ou o mais curto', () => {
    const list = JSON.parse(fs.readFileSync(DUPLICATES_PATH, 'utf8'));
    const HASH_SUFFIX = /-[a-f0-9]{8,16}$/;

    for (const g of list) {
      const canonFolder = path.dirname(g.canonico);
      const canonHasHash = HASH_SUFFIX.test(canonFolder);

      // Se o canônico tem sufixo hash, NENHUMA das duplicatas pode ser sem hash
      if (canonHasHash) {
        for (const dup of g.duplicatas) {
          const dupFolder = path.dirname(dup);
          assert.ok(
            HASH_SUFFIX.test(dupFolder),
            `Duplicata '${dup}' sem sufixo hash não pode ser preterida pelo canônico '${g.canonico}'`,
          );
        }
      }
    }
  });

  it('DEDUP_REMOVAL_PLAN.md deve documentar ambos os totais separados', () => {
    assert.ok(fs.existsSync(DEDUP_PLAN_PATH), 'DEDUP_REMOVAL_PLAN.md deve existir');
    const text = fs.readFileSync(DEDUP_PLAN_PATH, 'utf8');

    assert.match(text, /\*\*Total de Arquivos SKILL\.md Auditados:\*\*\s*[\d,]+/i);
    assert.match(text, /\*\*Capacidades Distintas \(Hashes SHA-256 Únicos\):\*\*\s*[\d,]+/i);
    assert.match(text, /NENHUM arquivo foi apagado neste PR/i);
  });
});
