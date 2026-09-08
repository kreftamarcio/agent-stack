Adiciona freios operacionais ao script de autoatualização e impede que ele escreva na branch padrão.

## O que mudou

| Item | Antes | Depois |
|---|---|---|
| Branch de destino do push | a branch corrente — em execução agendada, `main` | ao detectar `main`/`master`, cria `chore/auto-update-<timestamp>` e faz push nela |
| Mensagem de commit | terminava com `[skip ci]` | sem marcador; o commit passa pelo pipeline |
| Caminhos em stage | `skills/`, `.agents/`, `src/`, `scripts/`, `.gitlab/`, `.github/` | `skills/`, `.agents/` |
| Guarda de caminho | nenhuma | `FORBIDDEN_PATHS` com `process.exit(2)` antes de qualquer `git add` |
| Kill switch | inexistente | `AUTO_UPDATE_DISABLED=1` aborta antes de qualquer efeito |
| Dry-run | inexistente | `DRY_RUN=1` roda o ciclo, mostra o stage e não commita nem empurra |
| Cabeçalho | prometia "Circuit Breaker" | descreve o que existe: retry de push com backoff, mais os freios acima |

Com `src/`, `scripts/`, `.gitlab/` e `.github/` em stage, uma execução autônoma podia reescrever os próprios scripts e a configuração de CI. Com `[skip ci]`, o commit resultante chegava à branch padrão sem passar pelo pipeline.

## Como verificar

```bash
# Kill switch aborta sem efeito
AUTO_UPDATE_DISABLED=1 node scripts/run-autonomous-update.mjs

# Dry-run não commita nem empurra
DRY_RUN=1 node scripts/run-autonomous-update.mjs

# Nenhum marcador de pular CI
grep -c "skip ci" scripts/run-autonomous-update.mjs        # 0

# Caminhos proibidos declarados e verificados antes do stage
grep -n "FORBIDDEN_PATHS" scripts/run-autonomous-update.mjs

# Sintaxe
node --check scripts/run-autonomous-update.mjs
```

## Limitações

- O redirecionamento cria uma branch por execução. Sem merge ou limpeza, elas acumulam.
- O script não abre Pull Request automaticamente — a branch fica disponível para revisão humana.
- O retry de push continua sendo retry, não um circuit breaker por causa-raiz: não há teto de tentativas persistido entre execuções nem contagem por tipo de falha.
- O kill switch é lido no início da execução. Ele não interrompe uma execução já em andamento.

## Não implementado neste PR

- Abertura automática de PR a partir da branch gerada.
- Limpeza das branches `chore/auto-update-*` antigas.
- Teto de tentativas por causa-raiz persistido entre execuções.
