---
name: root-cause-ci-investigator
description: Análise sistemática de logs de CI/CD, isolamento de causas raízes, distinção de falhas transitórias vs determinísticas e contenção de retries cegos.
license: Apache-2.0
---

## Quando Usar (Triggers de Ativação)
Ative esta habilidade quando houver:
- **Falha em jobs ou pipelines de CI/CD (GitHub Actions, GitLab CI, Vercel Build)**
- **Exit code diferente de zero em comandos executados em runners automatizados**
- **Necessidade de isolar causa raiz sem recorrer a retries cegos**
- **Ocorrência de testes intermitentes (flaky tests) no ambiente de integração contínua**

## Quando NÃO Usar
- Desenvolvimento local com toda a suíte de testes aprovada.
- Avaliações puramente analíticas de negócio não relacionadas a pipelines de entrega.

## Entradas Obrigatórias
1. Log bruto da execução do CI/CD com stdout e stderr.
2. Arquivo de configuração da pipeline (`.gitlab-ci.yml`, `.github/workflows/*.yml`, `vercel.json`).
3. Diff do commit que disparou o job com falha.

## Procedimento Executável

### 1. Extração do Erro Fatal
- Isole a primeira linha de erro fatal real no log (ignore logs de encerramento em cascata).
- Capture o comando exato que disparou o exit code não-zero.

### 2. Classificação Causal
- **Falha Transitória de Infraestrutura:** Timeout de rede, desconexão de socket, erro 503 do registry de pacotes, esgotamento temporário de recursos do runner.
  - *Ação Autorizada:* Até 3 retentativas com backoff exponencial.
- **Falha Determinística de Software:** Erro de compilação TypeScript, falha em asserção de teste unitário, schema Zod inválido, arquivo ausente.
  - *Ação Mandatória:* ZERO retries. É expressamente proibido re-executar a pipeline sem alteração fundamentada no código.

### 3. Reprodução Local
- Reproduza localmente o comando exato que falhou no runner (`npx tsc --noEmit`, `npm test`, `npm run build`).

### 4. Resolução com Prova
- Implemente o patch corretivo mínimo.
- Execute novamente a verificação local e confirme exit code 0 antes de commitar para o repositório remoto.

## Evidências Exigidas
- Trecho do log de CI identificando a falha fatal.
- Log local demonstrando que o comando agora executa com sucesso.

## Origem e Licença
- Anthropic Claude Code Action & Padrões SRE / DORA.
- Licença: Apache 2.0. Atribuição preservada.
