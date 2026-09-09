# Módulo Especializado: gitlab-mr-investigation.md
Escopo: Investigação profunda de Merge Requests (MRs), diffs, revisões e impacto arquitetural no GitLab.

## Procedimento de Execução
1. Análise detalhada de diffs e impacto em pacotes do monorepo (`glab mr diff <id>`).
2. Identificação de regressão de contratos Zod, quebra de tipagem TypeScript e testes de unidade.
3. Auditoria de novos pacotes importados para prevenção de supply chain attacks e validação de aprovações.
