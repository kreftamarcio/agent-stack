import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allSkills, SPEC_FIELDS, fmtList } from '../lib/util.mjs';

const skills = allSkills();

test('B3a skill-frontmatter-spec (estrito): frontmatter presente, name e description obrigatórios, name igual ao diretório, nenhum campo fora da spec Agent Skills', () => {
  const violations = [];
  for (const s of skills) {
    if (s.missing) { violations.push(`${s.mod}: SKILL.md ausente`); continue; }
    if (!s.present) { violations.push(`${s.mod}: frontmatter ausente`); continue; }
    if (!s.fields.name) violations.push(`${s.mod}: name ausente`);
    if (!s.fields.description) violations.push(`${s.mod}: description ausente`);
    if (s.fields.name && s.fields.name !== s.mod) violations.push(`${s.mod}: name "${s.fields.name}" ≠ diretório`);
    const fora = s.keys.filter((k) => !SPEC_FIELDS.includes(k));
    if (fora.length) violations.push(`${s.mod}: campos fora da spec: ${fora.join(', ')}`);
  }
  console.log(`# módulos=${skills.length} com SKILL.md=${skills.filter((s) => !s.missing).length} violações estritas=${violations.length}`);
  if (violations.length) assert.fail(`${violations.length} violações da spec:\n    ${fmtList(violations, 8)}`);
});

test('B3b skill-frontmatter-spec (política da casa): license: MIT declarada no frontmatter de cada SKILL.md', () => {
  const semLicenca = skills.filter((s) => !s.missing && s.present && !/^MIT$/i.test(s.fields.license ?? ''));
  console.log(`# com license: MIT=${skills.length - semLicenca.length}/${skills.length}`);
  if (semLicenca.length) {
    assert.fail(`${semLicenca.length}/${skills.length} SKILL.md sem 'license: MIT' no frontmatter (política da casa; a spec Agent Skills PERMITE o campo, não o exige).\n    ${fmtList(semLicenca.map((s) => `${s.mod}: license=${s.fields.license ?? '(ausente)'}`), 6)}`);
  }
});
