---
name: data-deterministic-dag-architect
description: "Arquiteto de orquestração de pipelines analíticos determinísticos (Apache Airflow, dbt, Dagster), arquitetura Lakehouse Medallion (Bronze/Silver/Gold) e contratos de dados tipados."
license: Apache-2.0
domain: data-mlops
status: validated
triggers:
  - "Estruturação de pipelines ELT/ETL para ingestão e transformação de grandes volumes de dados"
  - "Implementação de arquitetura de camadas Lakehouse (Raw/Bronze, Cleansed/Silver, Curated/Gold)"
  - "Garantia de idempotência e capacidade de reprocessamento histórico (backfill) sem duplicatas"
doNotUse:
  - "Não crie DAGs com dependências cíclicas ou efeitos colaterais não idempotentes na execução"
  - "Não grave dados transformados diretamente na camada Gold sem validação prévia na camada Silver"
inputs:
  - "Fontes de dados de entrada (bancos relacionais, webhooks, arquivos em buckets de armazenamento)"
  - "Esquemas de dados tipados e regras de transformação de negócio"
  - "SLA de entrega dos dados e janela temporal de atualização (horária, diária, streaming)"
procedure: "1. Modelagem da topologia do grafo acíclico dirigido (DAG) com nós isolados e sem dependências ocultas.\n2. Ingestão bruta na camada Bronze preservando o payload original e metadados de captura.\n3. Limpeza, tipagem e deduplicação determinística com chaves surrogate na camada Silver.\n4. Agregação e modelagem dimensional em estrela ou snowflake para consumo de negócio na camada Gold.\n5. Execução de testes de qualidade no final de cada estágio com bloqueio automático da DAG em caso de falha."
definitionOfDone: "DAG configurada com execução idempotente comprovada, camadas Medallion estruturadas e testes dbt passando."
---

# Deterministic DAG & Lakehouse Architect

## Arquitetura de Dados Resiliente e Idempotente
Garante que pipelines de dados complexos possam falhar, ser reiniciados ou reprocessar dados históricos sem gerar duplicações, inconsistências de saldo ou corrupção de métricas de BI.

### Princípios da Arquitetura Medallion
- **Camada Bronze (Bruta):** Ingestão do dado exatamente como fornecido pela fonte, adicionando metadados de ingestão (`_ingested_at`, `_source_file`).
- **Camada Silver (Conformada):** Dados higienizados, normalizados, com schema validado, sem duplicações e tipos coerentes.
- **Camada Gold (Agregada):** Tabelas prontas para consumo direto por analistas de dados, dashboards e modelos preditivos.