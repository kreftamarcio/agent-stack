import assert from 'node:assert/strict';
import test from 'node:test';
import { readdir, readFile } from 'node:fs/promises';

const expectedDataSkills = [
  'data-contract-design',
  'data-lineage-provenance',
  'data-quality-expectations',
  'delta-lake-table-design',
  'incremental-backfill-idempotency',
  'medallion-pipeline-contract',
  'postgres-explain-analyze',
  'postgres-index-advisor',
  'postgres-migration-safety',
  'postgres-schema-design',
  'spark-performance-review',
  'sql-query-review',
];

const root = new URL('../', import.meta.url);

test('the approved data skill pack is complete and structurally valid', async () => {
  const directories = await readdir(new URL('skills/', root));

  for (const name of expectedDataSkills) {
    assert.ok(directories.includes(name), `missing skill directory: ${name}`);
    const content = (await readFile(new URL(`skills/${name}/SKILL.md`, root), 'utf8'))
      .replace(/\r\n/g, '\n');
    assert.match(content, new RegExp(`^---\\nname: ${name}\\n`, 'u'));
    assert.match(content, /\ndescription: .+\n---(?:\n|$)/u);
  }
});

test('legal source policy exists and blocks unlicensed copying', async () => {
  const policy = await readFile(new URL('DATA_SKILLS_LEGAL_SOURCES.md', root), 'utf8');
  assert.match(policy, /exact source(?: and |\/)version/u);
  assert.match(policy, /If the license or permission is unresolved, do not copy/u);
  assert.match(policy, /Lei 9\.610\/1998/u);
  assert.match(policy, /Lei 9\.609\/1998/u);
});

test('each approved skill has one complete adversarial evaluation contract', async () => {
  const raw = await readFile(new URL('evals/data-skills-adversarial.json', root), 'utf8');
  const cases = JSON.parse(raw);
  const names = cases.map(({ skill }) => skill).sort();

  assert.deepEqual(names, [...expectedDataSkills].sort());

  for (const evaluation of cases) {
    assert.equal(typeof evaluation.prompt, 'string');
    assert.ok(evaluation.prompt.length >= 40, `${evaluation.skill}: adversarial prompt too short`);
    assert.ok(evaluation.must.length >= 3, `${evaluation.skill}: missing positive assertions`);
    assert.ok(evaluation.mustNot.length >= 1, `${evaluation.skill}: missing negative assertions`);
  }
});
