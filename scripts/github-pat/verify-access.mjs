#!/usr/bin/env node
// Prova de acesso — PRIMEIRO comando a rodar depois de digitar o PAT no card da skill.
// Responde: de quem é o token, se ele enxerga sheenabrantleybfl8f-png/ski, que permissões tem, quais branches existem.
// Saída sempre com status HTTP bruto; nunca imprime o token.
//   RunWithCredentials: node skills/github-q1-agent-stack-pat/verify-access.mjs
import { api, paginate, assertRepo, REPO_PATH, FULL, out, die } from './lib.mjs';

const who = await api('GET', '/user', undefined, { allow: [401, 403] });
if (who.status !== 200) {
  die(
    `GET /user → HTTP ${who.status}\n${JSON.stringify(who.data)}\n` +
      `Diagnóstico: token inválido, expirado ou sem permissão de leitura de perfil.`,
    1,
  );
}

const repo = await api('GET', REPO_PATH, undefined, { allow: [401, 403, 404] });
if (repo.status !== 200) {
  const hint = {
    401: 'token inválido ou expirado.',
    403: 'token sem permissão suficiente (confira Contents e Pull requests: Read and write) ou rate limit esgotado.',
    404: `o token não enxerga ${FULL}. Confira no PAT: Repository access → Only select repositories → ${FULL}; e se o PAT pertence à conta dona do repositório.`,
  }[repo.status];
  die(
    `GET ${REPO_PATH} → HTTP ${repo.status}\n${JSON.stringify(repo.data)}\n` +
      `Token pertence a: ${who.data.login}\nDiagnóstico: ${hint}`,
    1,
  );
}
assertRepo(repo.data);

const branches = await paginate(`${REPO_PATH}/branches`);

out({
  token_de: who.data.login,
  repositorio: repo.data.full_name,
  privado: repo.data.private,
  default_branch: repo.data.default_branch,
  permissions: repo.data.permissions ?? 'não informado pela API',
  pushed_at: repo.data.pushed_at,
  branches: branches.map((b) => b.name),
  total_branches: branches.length,
  rate_limit_restante: repo.rate.remaining,
  verificado_em: new Date().toISOString(),
});
