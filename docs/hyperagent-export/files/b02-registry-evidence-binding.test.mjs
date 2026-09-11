import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, REGISTRY, MODULES_DIR, TEST_FILE_RE, treePaths, symlinks, registryEntries, walk, fmtList } from '../lib/util.mjs';

test('B2 registry-evidence-binding: status validated / behaviorProven exige teste executável existente na árvore', () => {
  const reg = readJson(REGISTRY);
  const tree = treePaths();
  const links = symlinks();
  const resolve = (p) => {
    for (const [k, v] of Object.entries(links)) if (p === k || p.startsWith(k + '/')) return v + p.slice(k.length);
    return p;
  };
  const testFiles = [...tree].filter((p) => TEST_FILE_RE.test(p));
  const entries = registryEntries(reg);
  const porStatus = entries.reduce((m, e) => ((m[e.status] = (m[e.status] ?? 0) + 1), m), {});
  const validadas = entries.filter((e) => e.status === 'validated' || e?.validation?.behaviorProven === true);
  const semEvidencia = [];
  for (const e of validadas) {
    const id = e.id ?? e.name;
    const noModulo = testFiles.some((p) => p.startsWith(`${MODULES_DIR}/${id}/`));
    const referenciados = [];
    walk(e, (_k, v) => {
      if (typeof v === 'string' && TEST_FILE_RE.test(v)) {
        const r = resolve(v.replace(/^\.\//, ''));
        if (tree.has(r)) referenciados.push(r);
      }
    });
    if (!noModulo && referenciados.length === 0) semEvidencia.push(id);
  }
  console.log(`# entradas=${entries.length} status=${JSON.stringify(porStatus)} validadas=${validadas.length} arquivos de teste na árvore=${testFiles.length} sem evidência executável=${semEvidencia.length}`);
  if (semEvidencia.length) {
    assert.fail(
      `${semEvidencia.length}/${validadas.length} entradas 'validated' não têm NENHUM teste executável — nem no diretório do módulo, nem referenciado na entrada. ` +
        `'behaviorProven: true' sem teste é declaração, não prova.\n    ${fmtList(semEvidencia, 8)}`,
    );
  }
});
