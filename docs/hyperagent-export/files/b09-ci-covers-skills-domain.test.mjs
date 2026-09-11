import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { abs, read, exists, parseCiJobs } from '../lib/util.mjs';

const DOMAIN = /\.agents\/skills|registry\.json|SKILL\.md|skills\//;

test('B9 ci-covers-skills-domain: pelo menos um job de CI (GitLab ou GitHub Actions) precisa validar o catálogo de skills (frontmatter, registry ou testes de módulo)', () => {
  const evidencias = [];
  if (exists('.gitlab-ci.yml')) {
    for (const j of parseCiJobs(read('.gitlab-ci.yml'))) if (j.script.some((l) => DOMAIN.test(l))) evidencias.push(`.gitlab-ci.yml job ${j.name}`);
  }
  const wfDir = abs('.github/workflows');
  const workflows = fs.existsSync(wfDir) ? fs.readdirSync(wfDir).filter((f) => /\.ya?ml$/.test(f)) : [];
  for (const w of workflows) if (DOMAIN.test(read(`.github/workflows/${w}`))) evidencias.push(`.github/workflows/${w}`);
  console.log(`# jobs GitLab=${exists('.gitlab-ci.yml') ? parseCiJobs(read('.gitlab-ci.yml')).length : 0} workflows GitHub=${workflows.length} evidências de cobertura do catálogo=${evidencias.length}`);
  if (!evidencias.length) {
    assert.fail('nenhum job de CI toca o catálogo de skills: os gates reais (typecheck, unit_tests) cobrem src/, e o domínio principal do repositório não tem gate.');
  }
});
