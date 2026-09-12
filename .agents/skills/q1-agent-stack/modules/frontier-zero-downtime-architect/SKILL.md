---
name: frontier-zero-downtime-architect
description: "Arquiteto de migração de esquemas com downtime zero utilizando o padrão Expand & Contract com backfills idempotentes em lote, e isolamento de contratos em micro-frontends."
license: MIT
domain: software-eng
status: validated
triggers:
  - "Planejamento e execução de alterações críticas de esquema de banco de dados em sistemas 24/7"
  - "Migração faseada de grandes bases de dados sem bloqueio de tabelas ou interrupção de transações"
  - "Isolamento e orquestração de módulos desacoplados em arquiteturas de micro-frontends"
doNotUse:
  - "Não renomeie ou remova colunas de banco de dados em produção em uma única etapa sem compatibilidade retroativa"
  - "Não execute backfills massivos em transações únicas sem controle de lotes e sem checkpoints"
inputs:
  - "Esquema atual do banco de dados e modelo de dados desejado para a nova versão"
  - "Volume de registros da tabela e taxa de escrita em produção (inserts/updates por segundo)"
  - "Contratos de API dos clientes web/mobile que consomem os serviços"
procedure: "1. Fase EXPAND: Adicionar novas colunas como nulas ou com defaults, mantendo o esquema antigo intacto.\n2. Dual Writing: Atualizar a aplicação para escrever paralelamente no modelo antigo e no modelo novo.\n3. Backfill Idempotente: Executar script de migração em lotes limitados (batches de 1.000) com pausas de resfriamento.\n4. Dual Reading e Cutover: Alternar a leitura para a nova estrutura após validação de 100% de integridade.\n5. Fase CONTRACT: Remover o código legado e dropar as colunas antigas com segurança comprovada."
definitionOfDone: "Migração de esquema executada com zero downtime, backfill idempotente auditado e legado removido."
---

# Zero-Downtime Migration & Micro-Frontend Architect

## Evolução Contínua de Sistemas sem Janela de Manutenção
Permite que sistemas críticos que processam milhões de transações diárias evoluam seus modelos de dados e suas interfaces sem jamais exibir páginas de indisponibilidade para o usuário.

### Fases do Padrão Expand & Contract
```text
Fase 1: Expand (Esquema v1 + v2 suportados simultaneamente)
Fase 2: Backfill em Lote (Preenchimento gradual dos registros legados)
Fase 3: Leitura e Escrita na v2 (Compatibilidade mantida)
Fase 4: Contract (Depreciação formal e exclusão dos artefatos da v1)
```