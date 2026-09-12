---
name: quality-tla-formal-spec-model-checker
description: "Validação de especificações formais de algoritmos distribuídos e protocolos com busca exaustiva de estados."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-tla-formal-spec-model-checker/SKILL.md
license: MIT
---

# Quality Tla Formal Spec Model Checker

Define modelos formais de protocolos concorrentes verificando ausência de deadlocks, vivacidade (liveness) e segurança de tipos através de exploração exaustiva do espaço de estados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Protocolos de consenso, algoritmos de trava distribuída e mecanismos complexos de sincronização.
- **Quando Recusar:** Sistemas de CRUD convencionais onde testes unitários tradicionais oferecem cobertura suficiente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityTlaFormalSpecModelCheckerInputSchema = z.object({
  tlaModelSpecification: z.string(),
  invariantsToVerify: z.array(z.string()),
  stateDepthLimit: z.number().int().positive().default(1000)
}).strict();

export const QualityTlaFormalSpecModelCheckerOutputSchema = z.object({
  verificationPassed: z.boolean(),
  statesExploredCount: z.number().int().positive(),
  counterexampleTrace: z.array(z.string()).optional()
}).strict();

export type TQualityTlaFormalSpecModelCheckerInput = z.infer<typeof QualityTlaFormalSpecModelCheckerInputSchema>;
export type TQualityTlaFormalSpecModelCheckerOutput = z.infer<typeof QualityTlaFormalSpecModelCheckerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Constrói a especificação formal contendo estado inicial, ações de próximo passo e invariantes.
2. Inicia a exploração do grafo de estados gerando todas as combinações de interleaving de processos.
3. Avalia os predicados de segurança em cada estado alcançável.
4. Ao detectar violação de invariante, sintetiza a sequência exata de passos que gerou a falha.

## 4. Guardrails & Invariantes de Segurança
Definir limites claros de profundidade e restrições de parâmetros para evitar explosão combinatória de estados.
