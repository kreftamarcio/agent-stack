---
name: quality-strict-typecheck-zero-any-enforcer
description: "Imposição rigorosa de compilação sem casts inseguros (any) e verificação de tipos estrita (noImplicitAny)."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-strict-typecheck-zero-any-enforcer/SKILL.md
license: MIT
---

# Quality Strict Typecheck Zero Any Enforcer

Analisa o relatório do compilador TypeScript assegurando que o código esteja livre de supressões de tipo, casts forçados ou evasões de verificação que comprometam a segurança de tipos em tempo de compilação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Todas as bases de código TypeScript em esteiras de integração contínua e revisões de código.
- **Quando Recusar:** Bases legadas em transição de JavaScript com plano formal de migração incremental aprovado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityStrictTypecheckZeroAnyEnforcerInputSchema = z.object({
  tsconfigPath: z.string(),
  typecheckDiagnosticLog: z.string()
}).strict();

export const QualityStrictTypecheckZeroAnyEnforcerOutputSchema = z.object({
  isStrictCompliant: z.boolean(),
  anyUsageCount: z.number().int().nonnegative(),
  typeErrorsFound: z.array(z.string()),
  strictFlagsEnabled: z.boolean()
}).strict();

export type TQualityStrictTypecheckZeroAnyEnforcerInput = z.infer<typeof QualityStrictTypecheckZeroAnyEnforcerInputSchema>;
export type TQualityStrictTypecheckZeroAnyEnforcerOutput = z.infer<typeof QualityStrictTypecheckZeroAnyEnforcerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Carrega as configurações do compilador confirmando a ativação das opções strict, noImplicitAny e strictNullChecks.
2. Executa a checagem de tipos em todo o projeto sem geração de arquivos de saída (noEmit).
3. Varre o código em busca de comentários de supressão (ts-ignore, ts-nocheck) sem justificativa referenciada.
4. Rejeita o build caso qualquer violação de tipagem estrita seja encontrada.

## 4. Guardrails & Invariantes de Segurança
O uso de 'any' é expressamente proibido; quando a tipagem for genérica, utilizar 'unknown' com guards tipados Zod.
