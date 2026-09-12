---
name: context-uncertainty-quantifier-confidence-score
description: "Quantificação de incerteza em respostas com base na densidade de evidências presentes no contexto."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-uncertainty-quantifier-confidence-score/SKILL.md
license: MIT
---

# Context Uncertainty Quantifier Confidence Score

Mede a confiança estatística e epistêmica do agente ao gerar código ou conclusões, sinalizando explicitamente quando faltam evidências documentais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Tomada de decisões em ambientes de produção de alta criticidade e geração de comandos destrutivos.
- **Quando Recusar:** Geração de código trivial padrão com bibliotecas amplamente consolidadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextUncertaintyQuantifierConfidenceScoreInputSchema = z.object({
  generatedContent: z.string(),
  supportingEvidenceContextCount: z.number().int().nonnegative(),
  conflictIndicatorsCount: z.number().int().nonnegative()
}).strict();

export const ContextUncertaintyQuantifierConfidenceScoreOutputSchema = z.object({
  confidenceScore: z.number().min(0).max(1),
  uncertaintyLevel: z.enum(["LOW", "MODERATE", "HIGH", "CRITICAL"]),
  recommendation: z.enum(["AUTO_EXECUTE", "HUMAN_AUDIT_REQUIRED", "ASK_FOR_CLARIFICATION"])

}).strict();

export type TContextUncertaintyQuantifierConfidenceScoreInput = z.infer<typeof ContextUncertaintyQuantifierConfidenceScoreInputSchema>;
export type TContextUncertaintyQuantifierConfidenceScoreOutput = z.infer<typeof ContextUncertaintyQuantifierConfidenceScoreOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Avalia o número de evidências diretas que apoiam as asserções do conteúdo gerado.
2. Subtrai penalidades caso haja indicadores de conflito ou ambiguidades no contexto disponível.
3. Calcula o escore normalizado de 0 a 1.
4. Se o nível de incerteza for HIGH ou CRITICAL, classifica a recomendação como HUMAN_AUDIT_REQUIRED.

## 4. Guardrails & Invariantes de Segurança
Proibido classificar confiança como LOW de incerteza se houver zero evidências comprobatórias no contexto primário.
