import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../');
const MCP_TOOL_PATH = path.join(REPO_ROOT, '.agents/skills/registry.mcp-tool.json');
const REGISTRY_PATH = path.join(REPO_ROOT, '.agents/skills/registry.json');

describe('MCP Tool Registry Contract — PR A Invariants', () => {
  it('deve existir o arquivo registry.mcp-tool.json com permissões de leitura', () => {
    assert.ok(fs.existsSync(MCP_TOOL_PATH), 'registry.mcp-tool.json deve existir');
  });

  it('deve conter a declaração explícita de arquivo gerado para prevenção de edição manual', () => {
    const raw = JSON.parse(fs.readFileSync(MCP_TOOL_PATH, 'utf8'));
    assert.ok(raw._comment, 'Deve conter campo _comment');
    assert.match(raw._comment, /AUTOMATICALLY GENERATED/i);
    assert.match(raw._comment, /REJECTED BY CI/i);
  });

  it('deve cobrir exatamente o conjunto real de status presentes no registry.json (sem gaps)', () => {
    const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
    const mcp = JSON.parse(fs.readFileSync(MCP_TOOL_PATH, 'utf8'));

    const realStatuses = new Set<string>();
    for (const s of reg.skills) {
      realStatuses.add(s.status);
    }

    const enumStatuses = mcp.inputSchema.properties.status.enum as string[];
    assert.ok(Array.isArray(enumStatuses), 'enum de status deve ser um array');

    for (const status of realStatuses) {
      assert.ok(
        enumStatuses.includes(status),
        `Status real '${status}' deve estar presente no enum do MCP tool`,
      );
    }

    // Não deve conter valores fictícios que não existem no registry
    for (const enumVal of enumStatuses) {
      assert.ok(
        realStatuses.has(enumVal),
        `Valor do enum '${enumVal}' deve ter ocorrência real no registry`,
      );
    }
  });

  it('deve conter totais derivados e datados compatíveis com os dados reais', () => {
    const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
    const mcp = JSON.parse(fs.readFileSync(MCP_TOOL_PATH, 'utf8'));

    assert.ok(mcp.generatedAt, 'Deve ter generatedAt');
    assert.ok(mcp.headSha, 'Deve ter headSha');
    assert.ok(mcp.totals, 'Deve ter objeto totals');
    assert.equal(mcp.totals.registered, reg.skills.length, 'Total registrado deve bater com registry.json');

    // Totais por status devem somar o total registrado
    let sumByStatus = 0;
    for (const count of Object.values(mcp.totals.byStatus) as number[]) {
      sumByStatus += count;
    }
    assert.equal(sumByStatus, reg.skills.length, 'Soma por status deve bater com total');
  });
});
