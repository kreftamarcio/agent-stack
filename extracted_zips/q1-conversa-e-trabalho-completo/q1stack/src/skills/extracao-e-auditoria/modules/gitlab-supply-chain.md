# Módulo Especializado: gitlab-supply-chain.md
Escopo: Dependências, lockfiles, SBOM, GitLab Dependency Scanning, Package Registry e proveniência de pacotes.

## Procedimento de Execução
1. Inspeção de Lockfiles (`package-lock.json`, `pnpm-lock.yaml`) e artefatos de dependência.
2. Detecção de vulnerabilidades via auditoria determinística (`npm audit` e GitLab Dependency Scanning).
3. Verificação de pacotes obsoletos e fontes não confiáveis na árvore de dependências do monorepo.
4. Política de Zero Vulnerabilidades Críticas/Altas para promoção a releases de produção.
