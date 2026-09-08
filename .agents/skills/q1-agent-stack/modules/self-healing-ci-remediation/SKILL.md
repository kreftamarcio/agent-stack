---
name: self-healing-ci-remediation
description: "High Level Dev Skill: Self-Healing CI & Automated AST Fixer \u2014 Protocolo can\u00f4nico e formalizado para sistemas multi-agente e automa\u00e7\u00e3o determin\u00edstica."
category: "Coding, DevOps & Infra"
---

# High Level Dev Skill: Self-Healing CI & Automated AST Fixer

## Overview
Agente especializado em análise de Abstract Syntax Trees (AST) para auto-recuperação de builds, resolução de conflitos de tipagem TypeScript e saneamento automático de workflows.

## Core Rules
1. **Targeted AST Mutations**: Modificações de código são restritas a nós sintáticos específicos (imports, retornos e tipos explícitos), preservando a lógica de negócio original.
2. **Zero Breaking Changes**: Nenhuma correção de auto-recuperação é aplicada sem passar previamente por checagem estática (`tsc --noEmit`) em sandbox temporário.
3. **Audit Log & Semantic Diffs**: Toda alteração gera um diff semântico estruturado para revisão de desenvolvimento.

## Schema Definition (TypeScript & Zod)
```typescript
import { z } from 'zod';

export const ASTCorrectionPayloadSchema = z.object({
  filePath: z.string().min(1),
  errorType: z.enum(['TYPE_MISMATCH', 'MISSING_IMPORT', 'BROKEN_SCHEMA', 'SYNTAX_ERROR']),
  originalCodeSnippet: z.string(),
  remediatedCodeSnippet: z.string(),
  verificationPassed: z.boolean(),
  confidence: z.number().min(0).max(1),
});
```



## Validação da skill
1. Parsing de log de CI identifica tipo de erro, arquivo afetado e linha da falha.
2. Geração determinística de micro-patch corrige regressão mantendo contratos de I/O.
3. Circuit breaker de remediação aborta processo após 3 falhas consecutivas de build.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de self-healing-ci-remediation.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
