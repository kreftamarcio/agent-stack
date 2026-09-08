## O que mudou

Adiciona `.github/workflows/ci.yml`. Até agora o repositório não tinha nenhuma verificação automática no GitHub: o único workflow presente é o de integração com o ClickUp, que não executa typecheck, testes nem auditoria.

O workflow roda em pull requests para `main` e em pushes para `main`, com quatro jobs independentes:

| Job | Comando | O que trava |
|---|---|---|
| Typecheck | `npm run typecheck` | Erro de tipo |
| Unit tests | `npm test` | Teste quebrado |
| Dependency audit | `npm audit --audit-level=high` | Vulnerabilidade high/critical |
| Lockfile drift | `npm install --package-lock-only` + `git diff --exit-code` | `package.json` alterado sem regenerar o lockfile |

Configuração de segurança da própria pipeline:

- `permissions: contents: read` no topo — o `GITHUB_TOKEN` fica somente-leitura.
- Actions fixadas por SHA de commit completo, com a tag em comentário: `actions/checkout@3d3c42e5…` (v7.0.1) e `actions/setup-node@82076278…` (v7.0.0). Tag é mutável; SHA não.
- `npm ci` sem rota alternativa — sem fallback para `npm install`, que anularia o lockfile.
- Nenhum step tolera falha: sem `continue-on-error` e sem operadores de fallback.
- `concurrency` por ref com cancelamento, `timeout-minutes` por job e runner fixado em `ubuntu-24.04` em vez de `ubuntu-latest`.

## Como verificar

1. Abrir a aba **Actions** deste PR e conferir os quatro jobs.
2. Cada job conclui verde ou falha apontando o comando exato no log.
3. Para confirmar que os gates são reais, basta observar que nenhum step tem `continue-on-error`.

## Limitações

- **Cobertura restrita a `src/`.** O `tsconfig.json` da raiz usa `include: ["src/**/*"]` e o script `test` roda apenas `src/**/*.test.ts`. Os 80 pacotes em `packages/*` não são verificados por este workflow. Integrá-los exige mudar o tsconfig e os scripts, e fica para um PR separado.
- **`npm ci` resolve todos os workspaces.** O `package.json` da raiz declara `workspaces: ["packages/*/*", "packages/*"]`, então a instalação percorre os 80 pacotes. Se algum `package.json` de workspace estiver malformado, os jobs falham na instalação e não no código — o log mostra qual.
- **O job de drift pode falhar por versão de npm.** Se o lockfile commitado tiver sido gerado por uma versão diferente da que acompanha o Node 22, a regeneração produz diff. A correção é regenerar o lockfile com essa versão e commitar, não afrouxar o job.
- **Auditoria vermelha é achado, não obstáculo.** Se `npm audit` acusar vulnerabilidade high/critical, o caminho é atualizar a dependência.

## Não implementado neste PR

- Verificação dos pacotes em `packages/*`.
- `.github/dependabot.yml` para manter os SHAs das actions atualizados.
- Regra de proteção de branch exigindo estes checks antes do merge — sem isso o gate existe mas não bloqueia.
