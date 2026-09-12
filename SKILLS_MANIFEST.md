# Skills Manifest — Q1 Digital Agent Stack

Mapeamento estruturado das skills ativas, módulos de inteligência e protocolos de engenharia no repositório `kreftamarcio/q1-agent-stack`.

## 1. Módulos Anti-Alucinação & Compliance (Stack de 7 Camadas)
- **`anti-hallucination-source-driven`**: Validação estrita baseada exclusivamente em fontes e evidências auditadas (Layer 1 - Gather).
- **`anti-hallucination-memory-anchor`**: Ancoragem temporal e semântica de memórias (Layer 2 - Act contínuo).
- **`anti-hallucination-clickup-brain`**: Diretrizes operacionais e de governança do workspace via ClickUp API (Layer 3 - Act condicional).
- **`anti-hallucination-structured-output`**: Enforcement de esquemas estruturados Zod / JSON Schema (Layer 4 - Verify 1).
- **`anti-hallucination-adversarial-11`**: Protocolo de auditoria adversarial com 11 camadas de checagem (Layer 5 - Verify 2).
- **`anti-hallucination-doubt-driven`**: Princípio da dúvida metódica e recusa determinística de suposições (Layer 6 - Verify 3).
- **`anti-hallucination-deterministic-gate`**: Gate mecânico determinístico de prova: typecheck, test, lint, build (Layer 7 - Verify 4 final).
- **`anti-hallucination-provider-playbook`**: Playbook de mitigação por provedor de inferência.

### Pipeline das 7 Camadas Anti-Alucinação (Loop COG)

| Fase | Layer | Skill | Papel & Invariante |
|------|-------|-------|--------------------|
| Gather | 1 | `anti-hallucination-source-driven` | Docs oficiais antes de qualquer código. Zero suposições. |
| Act (contínuo) | 2 | `anti-hallucination-memory-anchor` | Goal pinning + recall a cada N tool calls. Anti-context drift. |
| Act (condicional) | 3 | `anti-hallucination-clickup-brain` | Acesso estrito via ClickUp API; nunca estado da memória. |
| Verify 1 | 4 | `anti-hallucination-structured-output` | Validação batch em esquema tipado (Zod/JSON Schema) de todos os claims. |
| Verify 2 | 5 | `anti-hallucination-adversarial-11` | Ataque adversarial às claims com a taxonomia de 11 atalhos. |
| Verify 3 | 6 | `anti-hallucination-doubt-driven` | Dúvida sistemática em decisões não-triviais e alto risco. |
| Verify 4 (final) | 7 | `anti-hallucination-deterministic-gate` | Prova mecânica: tsc, test, lint, build (sem substituto por LLM). |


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