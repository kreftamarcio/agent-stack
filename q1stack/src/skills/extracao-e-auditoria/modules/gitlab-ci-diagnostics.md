# Módulo Especializado: gitlab-ci-diagnostics.md
Escopo: Diagnóstico causal de pipelines GitLab CI/CD, jobs, runners, artifacts e flakiness no .gitlab-ci.yml.

## Procedimento de Execução
1. Análise causal de falhas em pipelines de CI/CD (`glab ci status`, `glab ci trace`).
2. Identificação de divergências de ambiente em runners compartilhados/próprios e caching npm.
3. Mitigação autônoma de problemas conhecidos de ambiente, variáveis protegidas/mascaradas e lint de `.gitlab-ci.yml`.
