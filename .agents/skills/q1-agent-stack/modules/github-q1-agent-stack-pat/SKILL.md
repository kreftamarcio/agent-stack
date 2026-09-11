---
name: github-q1-agent-stack-pat
title: "github-q1-agent-stack-pat"
description: "Acesso REST ao repositório GitHub privado kreftamarcio/q1-agent-stack via fine-grained PAT, travado por código nesse único alvo: leitura de árvore, arquivos, branches, commits, PRs, check-runs e logs de jobs do GitHub Actions; escrita somente em branch nova + Pull Request (recusa main/master, recusa [skip ci], lê o SHA antes de gravar). Use quando a integração GitHub nativa não enxergar o repositório (404) ou quando for preciso verificar CI/abrir PRs no catálogo de skills do Q1 Agent Stack."
authType: api_key
tags: "[\"github\",\"q1-agent-stack\",\"pat\",\"rest-api\",\"pull-request\",\"fallback\",\"kreftamarcio\"]"
whenToUse: "Quando qualquer tarefa precisar ler ou alterar kreftamarcio/q1-agent-stack e a integração GitHub do Hyperagent devolver 404/403; para provar acesso (verify-access); para ler conclusões de jobs e logs do GitHub Actions de um PR ou da main; para abrir PRs de correção no catálogo. NÃO usar para outros repositórios."
isPinned: false
category: "AI Agents & LLM Engineering"
---

# github-q1-agent-stack-pat

## Quando Usar (Triggers de Ativação)
- Quando qualquer tarefa precisar ler ou alterar kreftamarcio/q1-agent-stack e a integração GitHub do Hyperagent devolver 404/403; para provar acesso (verify-access); para ler conclusões de jobs e logs do GitHub Actions de um PR ou da main; para abrir PRs de correção no catálogo. Ativação e operação via REST API com fine-grained PAT.


Acesso ao repositório privado **kreftamarcio/q1-agent-stack** pela API REST do GitHub usando um **fine-grained Personal Access Token** que o usuário digita no card desta skill — nunca no chat. Existe porque, em 07/09/2026, a integração GitHub nativa do Hyperagent devolvia `404 Not Found` para esse repositório mesmo com o app autorizado; este é o caminho de contorno.

## Garantias embutidas nos scripts (código, não convenção)

| Garantia | Onde | Efeito |
|---|---|---|
| Trava de alvo | `lib.mjs` (`OWNER`/`REPO` fixos; `assertRepo`) | Nenhum script aceita owner/repo como argumento; se a API devolver outro `full_name`, aborta com exit 2 |
| Sem escrita em branch protegida | `write.mjs` + `refuseDefaultBranch` | Recusa `main`, `master` e a `default_branch` lida da API — antes de qualquer chamada de rede |
| Sem `[skip ci]` | `refuseSkipCi` | Recusa mensagens de commit com `[skip ci]`, `[ci skip]`, `[no ci]`, `[skip actions]` |
| Sem escrita às cegas | `write.mjs put` | Lê o SHA atual do arquivo na branch antes do PUT; `--expect-sha` aborta se o arquivo mudou |
| Token nunca impresso | `lib.mjs api()` | Erros mostram método, caminho, status e corpo — nunca headers |
| Falha ruidosa | todos | Qualquer HTTP fora de 2xx encerra com exit 1 e o corpo bruto da API |

Códigos de saída: `0` ok · `1` erro HTTP/API · `2` recusa por trava ou uso incorreto · `3` GITHUB_TOKEN ausente.

## Configurar o token (uma vez, pelo usuário)

GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token:

- **Resource owner**: `kreftamarcio`
- **Repository access**: *Only select repositories* → `kreftamarcio/q1-agent-stack`
- **Permissions → Repository**: `Contents: Read and write`, `Pull requests: Read and write` (`Metadata: Read` entra automaticamente)
- **Expiration**: curta (30–90 dias). Revogue quando a integração nativa voltar a funcionar.

Cole o valor no campo **GITHUB_TOKEN** do card desta skill. O Hyperagent injeta o token como variável de ambiente só durante `RunWithCredentials`.

## Comandos

Todos executados via `RunWithCredentials` com `skillName: "github-q1-agent-stack-pat"`. Os caminhos abaixo assumem o diretório devolvido por `FetchSkillScripts`.

### 1. Provar acesso (sempre primeiro)
```
node <dir>/verify-access.mjs
```
Saída: `token_de`, `repositorio`, `privado`, `default_branch`, `permissions` (`push` precisa ser `true` para escrever), `branches`, `rate_limit_restante`, `verificado_em`. Em 404 imprime o diagnóstico: o PAT não enxerga o repo → conferir *Repository access* do token.

### 2. Ler
```
node <dir>/read.mjs info
node <dir>/read.mjs tree [ref] [--paths]        # árvore recursiva; --paths = uma linha por entrada (type<TAB>path)
node <dir>/read.mjs file <path> [ref] --print   # exibe conteúdo
node <dir>/read.mjs file <path> [ref] --out <arquivo-local>   # salva e confere bytes contra size
node <dir>/read.mjs branches
node <dir>/read.mjs commits [n] [ref]
```

### 3. Escrever (sempre branch nova + PR)
```
node <dir>/write.mjs branch <nome> [from]                      # cria refs/heads/<nome> a partir de from (padrão: default_branch)
node <dir>/write.mjs put <branch> <path> <arquivo-local> "<mensagem>" [--expect-sha <sha>]
node <dir>/write.mjs pr <head> "<título>" <corpo.md> [base] [--draft]
```
Fluxo canônico: `branch` → um ou mais `put` → `pr`. Título e corpo do PR descrevem a mudança técnica; notas, scores e diagnósticos internos NÃO vão para o PR (regra de confidencialidade do usuário).

## Fluxo de primeira execução recomendado

1. `verify-access` → colar a saída bruta no thread.
2. `read tree --paths` → contar `.agents/skills/q1-agent-stack/modules/*` e comparar com a medição do GitLab (58 módulos de topo em 07/09/2026). Paridade GitHub↔GitLab é hipótese até ser medida.
3. Só depois propor qualquer alteração.

## Limitações (declaradas)

- **API REST apenas, sem `git clone`**: SSH está bloqueado no sandbox e não há credencial de clone. Operações são arquivo a arquivo.
- **Arquivos > 1 MB**: a Contents API não devolve conteúdo inline; a Blobs API **não está implementada** nesta versão (`read file` falha com mensagem explícita).
- **Um arquivo por commit** em `put`: commits multi-arquivo via Git Data API (trees/commits) **não implementados**. Vários `put` na mesma branch geram vários commits.
- **Rate limit**: 5.000 req/h do PAT; sem retry automático — a saída mostra `rate-limit restante`.
- **Sem merge**: a skill não faz merge de PR por design; merge é decisão humana.
- **Governança**: o PAT é o token pessoal do usuário e contorna a governança do GitHub App. Expiração curta e revogação são responsabilidade do usuário.

## Não implementado

- Blobs API para arquivos grandes.
- Commits multi-arquivo atômicos.
- Leitura de status de checks/CI do PR (não há GitHub Actions no repo em 07/09/2026; CI oficial era `.gitlab-ci.yml`).
- Qualquer operação fora de `kreftamarcio/q1-agent-stack` — por design, permanente.

## Testes executados na criação (07/09/2026, sem token real)

`node --check` nos 4 arquivos; sem token → exit 3; token inválido → `GET /user → HTTP 401` com diagnóstico; `branch main`, `put master`, `put ... "[skip ci]"`, `pr main` → exit 2 antes de rede; `read branches` com token inválido → erro HTTP limpo sem headers; grep do valor do token nas saídas → 0 ocorrências. Nenhum teste com token real foi possível antes de o usuário digitá-lo.

## Verificação de CI (read-only) — capacidade comprovada em 07/09/2026

O PAT com Metadata: Read já autoriza a leitura de execuções do GitHub Actions. Endpoints usados e validados:

- `GET /repos/{owner}/{repo}/pulls/{n}` → state, draft, merged, head_sha, base_sha, commits, changed_files
- `GET /repos/{owner}/{repo}/commits/{sha}/check-runs?per_page=100` → nome, status e **conclusion** de cada job (o endpoint `/status` costuma vir `pending` com `statuses: []` quando só há check-runs — não confundir com 'sem CI')
- `GET /repos/{owner}/{repo}/actions/runs?head_sha={sha}` e `?branch=main` → run id, workflow path, event, conclusion
- `GET /repos/{owner}/{repo}/actions/jobs/{job_id}/logs` → log completo em texto (segue redirect); imprimir janelas de linhas em bruto em vez de só grep, porque o grep por /error|fail/ costuma capturar ruído de cleanup e perder a mensagem real do teste

Padrão recomendado: escrever um `.mjs` com `fetch` e headers `{ Authorization: Bearer $GITHUB_TOKEN, Accept: application/vnd.github+json, X-GitHub-Api-Version: 2022-11-28 }` e executá-lo por `RunWithCredentials` — passar headers por variável de shell dentro de `curl` quebra com `invalid authorization header format`.

Isso substitui o item 'Leitura de status de checks/CI do PR' da seção 'Não implementado'.
