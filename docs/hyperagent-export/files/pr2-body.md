## O que mudou

Reescreve `.github/workflows/clickup-brain-integration.yml`. O workflow atual não executa nenhuma sincronização — sua última etapa é condicionada a `scripts/q1-clickup-sync.ts`, arquivo que não existe no repositório, então o fluxo cai sempre no ramo alternativo e imprime uma mensagem de sucesso. Ele custa risco e não entrega função.

As mudanças, uma a uma:

| Antes | Depois | Motivo |
|---|---|---|
| Gatilhos `push`, `pull_request`, `issues`, `issue_comment`, `workflow_dispatch` | Apenas `workflow_dispatch` | `issues` e `issue_comment` fazem qualquer evento do repositório iniciar uma execução com os secrets disponíveis. Em repositório público, qualquer pessoa dispara |
| Sem bloco `permissions` | `permissions: contents: read` | Sem o bloco, o `GITHUB_TOKEN` assume a permissão padrão do repositório, que pode ser de escrita |
| `token: ${{ secrets.GH_ADMIN_TOKEN \|\| secrets.GITHUB_TOKEN }}` no checkout, sem `persist-credentials: false` | Checkout sem token, com `persist-credentials: false` | O token era gravado no `.git/config` do runner e ficava legível por qualquer step seguinte no mesmo job |
| `npm ci \|\| npm install` | Step removido | O `\|\|` anula o lockfile. E a instalação na raiz resolve os 80 workspaces, executando scripts de ciclo de vida de toda a árvore — logo depois do step que deixava a credencial em disco. Sem script para rodar, a instalação não tem propósito |
| `actions/checkout@v4`, `actions/setup-node@v4` | `actions/checkout` fixada por SHA de commit; `setup-node` removida | Tag é mutável. O SHA `3d3c42e5aac5ba805825da76410c181273ba90b1` corresponde à v7.0.1 e está citado em comentário |
| `runs-on: ubuntu-latest`, sem `timeout-minutes`, sem `concurrency` | `ubuntu-24.04`, `timeout-minutes: 10`, `concurrency` por ref | Imagem previsível e execuções limitadas |
| Termina imprimindo "Sincronização passiva concluída" | Termina com `exit 1` e mensagem explicando o que falta | Um workflow que não faz o que promete não deve reportar sucesso |

## Alternativa a considerar

**Apagar o arquivo é uma resposta igualmente válida, e mais simples.** Este PR o mantém porque a intenção de integrar o ClickUp parece real e a ferramenta usada aqui só cria e atualiza arquivos, não remove. Se a integração não for retomada em curto prazo, remover o workflow é preferível a mantê-lo declarado como não implementado.

## Como verificar

1. Conferir que o bloco `on:` contém apenas `workflow_dispatch`.
2. Conferir que não há nenhuma referência a `secrets.` no arquivo.
3. Acionar manualmente em **Actions**: o job deve falhar com a mensagem de não implementado — esse é o comportamento esperado enquanto o script não existir.

## Recomendação fora do diff

Os secrets `GH_ADMIN_TOKEN` e `CLICKUP_API_KEY`, se estiverem configurados neste repositório, ficaram disponíveis a execuções deste workflow. Rotacioná-los é barato e independe deste PR.

## Limitações

- Não remove o arquivo, apenas o neutraliza.
- Não implementa `scripts/q1-clickup-sync.ts` — a integração continua inexistente, agora declarada como tal.
- Não altera secrets nem configurações do repositório, que ficam fora do alcance de um pull request.
