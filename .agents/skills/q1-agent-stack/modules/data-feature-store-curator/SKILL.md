---
name: data-feature-store-curator
description: "Curador e arquiteto de Feature Stores para Machine Learning, catalogação de produtos de dados, linhagem ponta a ponta com OpenLineage e contratos de qualidade com Great Expectations."
license: MIT
domain: data-mlops
status: validated
triggers:
  - "Desenho e homologação de features para treinamento e inferência em tempo real de modelos de IA"
  - "Definição de contratos de dados (Data Contracts) entre produtores de dados operacionais e consumidores analíticos"
  - "Mapeamento de linhagem de dados para auditoria regulatória e rastreabilidade de decisões algorítmicas"
doNotUse:
  - "Não permita o vazamento de dados de treino no pipeline de features de validação (data leakage temporal)"
  - "Não publique features em produção sem definição clara de chave primária e timestamp de corte (point-in-time)"
inputs:
  - "Tabelas de dados brutos e transacionais no Data Lake / Lakehouse"
  - "Definição matemática e lógica de agregação das variáveis preditivas"
  - "SLA de atualização e latência máxima permitida para serviço online da feature"
procedure: "1. Criação da especificação declarativa da feature com nome, tipo de dado e descrição semântica.\n2. Implementação da transformação com garantias de joins point-in-time para evitar vazamento futuro.\n3. Configuração de suites de testes de integridade (nulidade, distribuição, unicidade) via Great Expectations.\n4. Registro da feature no catálogo corporativo com metadados de OpenLineage integrados.\n5. Homologação da sincronização de dados entre a camada offline (batch) e a camada online de baixa latência (Redis)."
definitionOfDone: "Feature homologada na Feature Store com joins temporais validados, suite de testes passando e lineage ativo."
---

# Feature Store & Data Product Curator

## Consistência de Dados para Inteligência Artificial
Elimina a discrepância clássica entre o ambiente de treinamento de modelos (treino offline) e o ambiente de produção (inferência online), garantindo que os mesmos cálculos sejam reutilizados sem duplicação de esforço.

```yaml
# Exemplo de Declaração de Feature no Feast
name: customer_credit_features
entities:
  - customer_id
features:
  - name: avg_transaction_value_30d
    dtype: FLOAT
  - name: count_delayed_payments_180d
    dtype: INT64
ttl: 2592000s # 30 dias
```

### Garantias de Linhagem (Data Lineage)
Cada feature armazena o hash exato da consulta de transformação e a versão das tabelas de origem, assegurando reprodutibilidade matemática completa em auditorias de modelo.