# Skills Manifest — Q1 Digital Agent Stack

Mapeamento estruturado das skills ativas, módulos de inteligência e protocolos de engenharia no repositório `kreftamarcio/q1-agent-stack`.

## 1. Módulos Anti-Alucinação & Compliance
- **`anti-hallucination-adversarial-11`**: Protocolo de auditoria adversarial com 11 camadas de checagem.
- **`anti-hallucination-source-driven`**: Validação estrita baseada exclusivamente em fontes e evidências auditadas.
- **`anti-hallucination-doubt-driven`**: Princípio da dúvida metódica e recusa determinística de suposições.
- **`anti-hallucination-structured-output`**: Enforcement de esquemas estruturados Zod / JSON Schema.
- **`anti-hallucination-memory-anchor`**: Ancoragem temporal e semântica de memórias.
- **`anti-hallucination-clickup-brain`**: Diretrizes operacionais e de governança do workspace.

## 2. Módulos Ultra Hard Dev (Orquestração & Resiliência)
- **`dag-orchestrator-loop-gating`**: Orquestração determinística de DAGs com prevenção de ciclos e limites de profundidade.
- **`formal-verification-state-guard`**: Asserções de invariantes em runtime e rollbacks automáticos.
- **`distributed-rate-mesh`**: Mesh distribuído de rate limiting, fallback e circuit breaking multi-provedor.
- **`self-healing-ci-remediation`**: Recuperação de falhas via AST e saneamento automático de builds.
- **`semantic-memory-router`**: Roteamento semântico isolado com higienização estrita de dados sensíveis.

## 3. Módulos de Automação n8n & Bridge MCP
- **`n8n-deterministic-workflow-guard`**: Validação determinística de webhooks, idempotência por hash e circuit breaker para n8n.
- **`n8n-mcp-agentic-bridge`**: Ponte padronizada entre workflows do n8n e ferramentas MCP com esquemas Zod e sanitização de contexto.

## 4. SQL e PostgreSQL
- **`sql-query-review`**: Revisão baseada no schema real, cardinalidade, nulos, determinismo e plano medido.
- **`postgres-schema-design`**: Modelagem relacional com invariantes, constraints, lifecycle, tenancy e privacidade.
- **`postgres-index-advisor`**: Recomendação de índices baseada em workload, seletividade, plano e custo de escrita.
- **`postgres-explain-analyze`**: Interpretação segura de planos reais, buffers, loops, estimativas, spill e WAL.
- **`postgres-migration-safety`**: Migrações com análise de lock/rewrite, expand-migrate-contract, backfill e recovery.

## 5. Engenharia de Dados
- **`data-contract-design`**: Contratos executáveis de schema, semântica, qualidade, ownership, SLO e compatibilidade.
- **`medallion-pipeline-contract`**: Bronze, Silver e Gold com trust boundaries, replay e publicação governada.
- **`incremental-backfill-idempotency`**: Incrementais e backfills retomáveis, convergentes e resistentes a duplicação.
- **`data-quality-expectations`**: Expectations executáveis com severidade, quarentena, observabilidade e fail-closed.
- **`data-lineage-provenance`**: Linhagem reproduzível ligando fonte, schema, commit, execução e saída.

## 6. Lakehouse Distribuído
- **`delta-lake-table-design`**: Delta Lake portátil com merge, schema, layout, manutenção e recovery testados.
- **`spark-performance-review`**: Revisão Spark/PySpark guiada por plano e métricas de shuffle, skew, spill e custo.

## Compliance de fontes

Todas as skills desta expansão são originais e seguem `DATA_SKILLS_LEGAL_SOURCES.md`. Materiais Databricks são referência, não conteúdo para reprodução.