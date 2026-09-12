# PR 0 — CI GitHub Actions (juiz factual) — pacote de execução

**Repositório alvo:** github.com/sheenabrantleybfl8f-png/ski · **Base:** `main`
**Preparado em:** 07/09/2026 · **Executor:** Repo Standards Engineer (Super Agent no ClickUp)
**Anexo obrigatório:** `ci.yml` (130 linhas · SHA-256 `d3c56aafcb19ad80b78a704c3a2fd9a0fa406a50eba601c1f1c55880cf63e6ed`)

---

## 0. Aviso de proveniência — leia antes de tudo

Este pacote foi preparado **sem leitura do repositório alvo**. A conexão usada na preparação não tinha acesso a `sheenabrantleybfl8f-png/ski` (todas as chamadas retornaram `404 Not Found` em 07/09/2026, 16:36 BRT). O conteúdo do `ci.yml` foi derivado de:

- padrões de hardening de GitHub Actions (permissões mínimas, pin por SHA, instalação congelada, gates fail-closed);
- os scripts de `package.json` observados no **espelho GitLab** `Q1digital/q1-agent-stack @ main (412de7da)` em 07/09/2026 — `typecheck`, `test`, `audit:security`, `engines.node >= 20.0.0`;
- SHAs de commit das actions lidos na API do GitHub na mesma data (seção 5).

Consequência prática: **três premissas ainda não foram verificadas no GitHub** e a Seção 1 existe justamente para verificá-las. Se qualquer uma falhar, o PR não deve ser aberto como está.

---

## 1. PRIMEIRO PASSO — Checagem de falsificação (bloqueante, somente leitura)

**Nada é escrito antes desta seção estar concluída e registrada na task.** Sem escrita, sem branch, sem commit.

Execute as quatro leituras e registre o resultado literal de cada uma na task:

| # | Chamada | Resultado esperado | Se divergir |
|---|---|---|---|
| 1.1 | `get_file_contents(owner=sheenabrantleybfl8f-png, repo=q1-agent-stack, path=.github/workflows)` | **404** ou diretório sem nenhum `.yml` de CI | Se já existe workflow: **PARE**. Cole o conteúdo dele na task. Este PR só faz sentido quando não há gate. |
| 1.2 | `get_file_contents(path=package.json)` | Contém os scripts `typecheck`, `test` e `audit:security` | Se `typecheck` ou `test` não existirem: **PARE**. O workflow chamaria script inexistente e falharia por motivo errado. Reporte quais existem. |
| 1.3 | `get_file_contents(path=package-lock.json)` | Arquivo existe | Se não existir: **PARE**. `npm ci` falha por definição sem lockfile; o PR viraria vermelho por causa errada. |
| 1.4 | `list_commits(sha=main, perPage=1)` | Anote o SHA do HEAD | Compare com `412de7da` (espelho GitLab). Divergente é normal — só registre qual é, para rastrear o que foi verificado contra o quê. |

**Registro obrigatório na task**, nesta forma:

```
Checagem de falsificação — PR 0 — <data/hora>
1.1 .github/workflows: <404 | lista de arquivos>
1.2 package.json scripts: typecheck=<sim/não> test=<sim/não> audit:security=<sim/não>
1.3 package-lock.json: <existe | não existe>
1.4 HEAD de main: <sha> (semente comparada: 412de7da)
Veredito: <PODE PROSSEGUIR | BLOQUEADO — motivo>
```

Só depois de "PODE PROSSEGUIR" registrado, e só depois de a pessoa responder **`APROVADO: PR 0`** na mesma thread, siga para a Seção 2.

---

## 2. Execução

- **Branch:** `ci/CU-<id-da-task>-github-actions`, criada a partir de `main` — `create_branch`.
- **Arquivo:** `.github/workflows/ci.yml`, com o conteúdo **idêntico** ao anexo. Enviar em um único commit — `push_files`.
- **Mensagem de commit:** `ci: add GitHub Actions workflow for typecheck, tests and audit`
- **Título do PR:** `CU-<id-da-task> ci: add GitHub Actions workflow for typecheck, tests and audit`
- **Corpo do PR** (neutro — sem menção a auditoria, notas, scores ou "defeito nº"):

```
## O que mudou

Adiciona `.github/workflows/ci.yml`, executado em pull requests para `main` e em pushes para `main`, com quatro jobs independentes:

- **Typecheck** — `npm run typecheck`
- **Unit tests** — `npm test`
- **Dependency audit** — `npm audit --audit-level=high`
- **Lockfile drift** — regenera o lockfile e exige diff vazio

Configuração: `permissions: contents: read` no topo, `concurrency` por ref com cancelamento, `timeout-minutes` por job, Node 22, instalação congelada com `npm ci`, actions fixadas por SHA de commit com a tag em comentário.

## Como verificar

1. Abrir a aba Actions deste PR e confirmar os quatro jobs.
2. Cada job conclui verde ou falha por causa real — o log mostra o comando exato. Nenhum job tolera falha silenciosamente.

## Limitações

- Cobre o que o `tsconfig.json` raiz inclui (`src/**`) e os testes em `src/`. Os pacotes em `packages/*` não são verificados por este workflow.
- Se `npm audit` encontrar vulnerabilidade high/critical, o job falha por projeto. A correção é atualizar a dependência, não afrouxar o gate.
- O job de drift pode falhar se o lockfile commitado tiver sido gerado por uma versão de npm diferente da que acompanha o Node 22. A correção é regenerar o lockfile com essa versão e commitar.
```

---

## 3. Leitura pós-escrita e observação do juiz

1. `get_file_contents(path=.github/workflows/ci.yml, ref=ci/CU-<id>-github-actions)` — conferir: **130 linhas**, **8 ocorrências** de `uses: actions/`, primeira linha `# CI — typecheck, testes e auditoria de dependências (fail-closed)`.
2. `pull_request_read(method=get)` — anotar **número e URL** do PR. Só declarar "PR aberto" depois desta leitura.
3. `actions_list` / `actions_get` no run disparado pelo PR; `get_job_logs` de todo job que falhar.
4. Registrar na task a conclusão dos quatro jobs, um a um.

**Critério de pronto:** os quatro jobs executaram e cada conclusão está registrada. Vermelho em `audit` ou em `lockfile-drift` **não** é motivo para editar o workflow — é o primeiro achado real do juiz. Abrir subtask por causa-raiz e reportar.

---

## 4. Proibido neste PR

- Push em `main`.
- `continue-on-error`, `|| true`, `|| echo`, ou trocar `npm ci` por `npm install`.
- Substituir os SHAs por tags (`@v7`) ou por SHAs não lidos na fonte.
- Alterar o `ci.yml` para "fazer passar". Se falhar, o achado é o produto.
- Mencionar auditoria, notas, scores ou numeração de defeitos no título, corpo ou commits.

---

## 5. Proveniência dos pins (API do GitHub, lidos em 07/09/2026)

| Action | Tag | SHA de commit | Data do commit | Release |
|---|---|---|---|---|
| `actions/checkout` | v7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` | 2026-07-17 | [v7.0.1](https://github.com/actions/checkout/releases/tag/v7.0.1), publicada 2026-07-20 |
| `actions/setup-node` | v7.0.0 | `820762786026740c76f36085b0efc47a31fe5020` | 2026-07-14 | [v7.0.0](https://github.com/actions/setup-node/releases/tag/v7.0.0), marcada imutável |

Alternativa conservadora, um major atrás (SHAs também lidos em 07/09/2026): `actions/checkout` v6.1.0 → `d23441a48e516b6c34aea4fa41551a30e30af803`; `actions/setup-node` v6.5.0 → `249970729cb0ef3589644e2896645e5dc5ba9c38`. Se trocar, trocar nos **oito** `uses:` e nos comentários de tag.

Runner fixado em `ubuntu-24.04` (em vez de `ubuntu-latest`) para que a imagem não mude sem um diff no repositório.

**Validação executada no arquivo anexo em 07/09/2026:** parse YAML sem erro; 4 jobs; 8/8 `uses` com SHA de 40 caracteres; `permissions: contents: read`; nenhum `continue-on-error`; nenhum operador de fallback em `run`. Scanners de hardening e de invocação de testes: 0 achados.

---

## 6. Riscos conhecidos (declarados, não mitigados neste PR)

- **Workspaces npm.** O `package.json` raiz declara `workspaces: ["packages/*/*", "packages/*"]`. Tanto `npm ci` quanto `npm install --package-lock-only` resolvem **todos** os pacotes. Se algum `package.json` de workspace estiver malformado, ou usar o protocolo `workspace:*` (que o npm não suporta), os jobs `test`, `typecheck` e `lockfile-drift` falham na instalação — não no código. Esse é um achado legítimo: reportar a causa-raiz, não contornar.
- **Inventário incompleto.** Os ~80 pacotes em `packages/*` nunca foram inventariados por leitura completa. O risco acima não pôde ser descartado antecipadamente.
- **Escrita concorrente em `main`.** Enquanto o job agendado do GitLab (`auto_update_job`) existir com `GITHUB_TOKEN`, ele pode empurrar commits diretamente para a `main` do GitHub, contornando qualquer gate deste workflow. Endereçado no PR 2 do roadmap; desligar o schedule é ação humana.

---

## 7. Dívidas para o roadmap (não fazer aqui)

- Integrar `packages/*` ao typecheck e aos testes (`include` do tsconfig e scripts por workspace).
- `.github/dependabot.yml` com `package-ecosystem: github-actions` (semanal) e `npm`, para que os SHAs fixados sejam atualizados por PR em vez de envelhecerem em silêncio.
- Avaliar `npm ci --ignore-scripts` depois de confirmar que nenhum pacote depende de script de instalação.
- Ruleset/branch protection em `main` exigindo os quatro checks deste workflow como obrigatórios — sem isso o gate existe mas não bloqueia merge.
