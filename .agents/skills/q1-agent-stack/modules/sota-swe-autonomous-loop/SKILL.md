---
name: sota-swe-autonomous-loop
description: Padrão de engenharia de software autônoma com loops ReAct/DAG determinísticos, teto estrito de 3 retries e circuit breakers fail-closed.
license: MIT
---

# SOTA SWE Autonomous Loop

## Contexto & Propósito
Este protocolo formaliza a execução de agentes autônomos em tarefas de engenharia de software complexas, eliminando alucinações, retries infinitos e desvios de contexto.

## Invariantes e Diretrizes Estritas
1. **Zero-Drift & DAG:** Toda execução deve ser decomposta em um grafo acíclico dirigido (DAG) com nós idempotentes.
2. **Teto de Tentativas:** Nunca exceder `maxAttempts: 3` por nó de execução.
3. **Fail-Closed & Circuit Breaker:** Se houver 3 falhas consecutivas, abortar com log forense e sinalizar ao auditor.
4. **Verificação RED-GREEN:** Nenhum código é alterado sem antes estabelecer o teste RED de reprodução ou invariante de contrato.

```bash
# Execução determinística de validação do loop
npm run test:swe-loop -- --max-attempts=3 --fail-fast
```

## Limitações & Quando Não Usar
- Não use em scripts de migração de banco de dados sem backup ativo ou ambiente não transacional.
- Não aplique para tarefas puramente exploratórias sem contratos de entrada e saída claros.
