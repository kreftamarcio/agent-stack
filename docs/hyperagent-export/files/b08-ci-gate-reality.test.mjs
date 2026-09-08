import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, exists, parseCiJobs, fmtList } from '../lib/util.mjs';

const jobs = exists('.gitlab-ci.yml') ? parseCiJobs(read('.gitlab-ci.yml')) : [];
console.log(`# jobs=${jobs.map((j) => `${j.name}[${j.stage ?? '?'}${j.allowFailure ? ',allow_failure' : ''}]`).join(' ')}`);

test('B8a ci-gate-reality: todo allow_failure: true precisa de justificativa registrada em ci/allow-failure-justifications.json', () => {
  const soft = jobs.filter((j) => j.allowFailure);
  const allowlist = exists('ci/allow-failure-justifications.json') ? JSON.parse(read('ci/allow-failure-justifications.json')) : null;
  const semJustificativa = soft.filter((j) => !allowlist || !allowlist[j.name]);
  if (semJustificativa.length) {
    assert.fail(`${semJustificativa.length} job(s) com allow_failure: true sem justificativa (${allowlist ? 'ausentes na allowlist' : 'arquivo ci/allow-failure-justifications.json não existe'}):\n    ${fmtList(semJustificativa.map((j) => `${j.name} (stage ${j.stage})`))}`);
  }
});

test('B8b ci-gate-reality: jobs de segurança (stage security ou nome com audit/security/sast/secret) não podem ter allow_failure: true', () => {
  const cosmeticos = jobs.filter((j) => j.allowFailure && (j.stage === 'security' || /audit|security|sast|secret/i.test(j.name)));
  if (cosmeticos.length) assert.fail(`${cosmeticos.length} gate(s) de segurança são cosméticos — nunca reprovam o pipeline:\n    ${fmtList(cosmeticos.map((j) => `${j.name}: ${j.script.join(' && ') || '(sem script)'}`))}`);
});
