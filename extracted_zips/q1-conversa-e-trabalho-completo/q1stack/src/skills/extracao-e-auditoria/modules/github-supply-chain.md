# Módulo Especializado: github-supply-chain.md
Escopo: Dependências, lockfiles, SBOM, assinatura, proveniência e contributor trust.

## Procedimento de Execução
1. Inspeção de Lockfiles (`package-lock.json`, `bun.lock`, `pnpm-lock.yaml`).
2. Detecção de vulnerabilidades via auditoria determinística (`npm audit`).
3. Verificação de pacotes obsoletos e versões de risco na árvore de dependências.
4. Política de Zero Vulnerabilidades Críticas/Altas para promoção a releases de produção.
