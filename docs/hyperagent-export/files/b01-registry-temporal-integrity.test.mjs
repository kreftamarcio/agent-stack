import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, REGISTRY, walk, fmtList } from '../lib/util.mjs';

test('B1 registry-temporal-integrity: nenhum lastRun pode ser posterior ao generatedAt do próprio registry', () => {
  const reg = readJson(REGISTRY);
  assert.equal(typeof reg.generatedAt, 'string', 'registry sem generatedAt');
  const genMs = Date.parse(reg.generatedAt);
  const runs = [];
  walk(reg, (k, v, _trail, _parent, ctx) => {
    if (k === 'lastRun' && typeof v === 'string') runs.push({ ctx, lastRun: v, futuro: Date.parse(v) > genMs });
  });
  const futuros = runs.filter((r) => r.futuro);
  const distintos = new Set(runs.map((r) => r.lastRun));
  console.log(`# generatedAt=${reg.generatedAt} | lastRun: total=${runs.length} distintos=${distintos.size} posteriores=${futuros.length}`);
  if (futuros.length) {
    assert.fail(
      `${futuros.length}/${runs.length} lastRun são POSTERIORES ao generatedAt (${reg.generatedAt}); valores distintos de lastRun: ${distintos.size}. ` +
        `Um artefato não pode registrar execução futura; um único timestamp para todas as entradas é assinatura de escrita em lote.\n    ${fmtList(futuros.map((f) => `${f.ctx}: ${f.lastRun}`), 5)}`,
    );
  }
});
