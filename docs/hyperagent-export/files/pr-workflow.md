Aplica pin por SHA, privilégio mínimo e falha explícita ao workflow `clickup-brain-integration.yml`.

## O que mudou

| Item | Antes | Depois |
|---|---|---|
| `actions/checkout` | `@v4` (tag mutável) | `@11d5960a326750d5838078e36cf38b85af677262` |
| `actions/setup-node` | `@v4` (tag mutável) | `@49933ea5288caeca8642d1e84afbd3f7d6820020` |
| `permissions` | ausente (herda o default do repositório) | `contents: read` |
| Instalação | `npm ci \|\| npm install` | `npm ci` |
| Token do checkout | `${{ secrets.GH_ADMIN_TOKEN \|\| secrets.GITHUB_TOKEN }}` | default do runner |
| Gatilhos | `push`, `pull_request`, `issues`, `issue_comment`, `workflow_dispatch` | `push`, `pull_request`, `workflow_dispatch` |
| Script ausente | `echo "Nenhum script customizado encontrado. Sincronização passiva concluída."` (sai 0) | `::error::` + `exit 1` |

Os SHAs foram resolvidos a partir das tags `v4` via `api.github.com/repos/<action>/git/ref/tags/v4` na data deste PR.

## Por que os gatilhos de issue saíram

Com `issues` e `issue_comment`, o job era acionável por qualquer pessoa capaz de comentar numa issue, e o passo de execução recebia `GH_ADMIN_TOKEN` e `CLICKUP_API_KEY` no ambiente. Removendo esses gatilhos, a superfície de acionamento fica restrita a `push`, `pull_request` e execução manual.

## Por que o job agora falha em vez de reportar sucesso

`scripts/q1-clickup-sync.ts` não existe no repositório. O workflow fazia checkout, instalava dependências e imprimia "Sincronização passiva concluída", terminando verde sem executar sincronização alguma. Passa a falhar com mensagem explícita.

## Como verificar

```bash
# SHAs conferem com as tags v4 na origem
curl -s https://api.github.com/repos/actions/checkout/git/ref/tags/v4   | grep '"sha"'
curl -s https://api.github.com/repos/actions/setup-node/git/ref/tags/v4 | grep '"sha"'

# Nenhuma action por tag, permissions presente, sem fallback de install
grep -n "uses:" .github/workflows/clickup-brain-integration.yml
grep -n "permissions:" .github/workflows/clickup-brain-integration.yml
grep -c "npm ci ||" .github/workflows/clickup-brain-integration.yml   # 0
```

## Limitações

- O pin fixa o SHA que a tag `v4` apontava na data deste PR. Atualizações futuras exigem repin manual.
- `permissions: contents: read` cobre o que o job faz hoje (checkout e leitura). Se a sincronização passar a escrever no repositório, a permissão precisa ser ampliada explicitamente.

## Não implementado neste PR

- O script `scripts/q1-clickup-sync.ts`. Enquanto ele não existir, o workflow falha por desenho.

## O que precisa ser decidido

Se a sincronização com o ClickUp deve mesmo ocorrer em eventos de issue. Se sim, o caminho seguro é um workflow separado, com `permissions` próprias e sem secrets privilegiados no ambiente do job.
