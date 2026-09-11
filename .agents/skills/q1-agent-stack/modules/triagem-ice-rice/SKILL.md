---
name: triagem-ice-rice
description: Metodologia formal de priorização de backlog e decisões de produto/engenharia via pontuação quantitativa normalizada ICE (Impact, Confidence, Ease) e RICE (Reach, Impact, Confidence, Effort).
category: "Product, Growth & Communication"
---

# Q1 Skill: Triagem ICE RICE

## 1. Quando usar (Triggers de Ativação)
- Use para priorizar backlog com ICE ou RICE quando há alternativas concorrentes, capacidade de engenharia limitada e premissas explícitas.
- Ative quando for necessário ranquear features, correções técnicas, iniciativas de produto ou tarefas de sprints com critérios objetivos e reproduzíveis.
- Gatilho canônico para planejamento de roadmap, alocação de capacidade e desempate de prioridades.

## 2. Princípios de Execução
1. **Definição de Escopo & Horizonte:** Defina decisão, horizonte temporal e unidade de impacto antes de pontuar. Escolha **ICE** para triagem rápida ou **RICE** quando o alcance (`Reach`) for empiricamente mensurável.
2. **Fórmula & Normalização:** Mostre a fórmula e normalize escalas antes de pontuar. Cada nota precisa de evidência primária ou premissa explicitamente rotulada.
   - **ICE Score:** `Impacto (1-10) × Confiança (1-10) × Facilidade (1-10)`
   - **RICE Score:** `(Alcance × Impacto × Confiança) / Esforço`
3. **Incerteza & Intervalos:** Calcule intervalo quando houver incerteza; não use precisão decimal teatral.
4. **Restrições Externas:** Aplique dependências, risco, custo de atraso e trabalho obrigatório/regulatório como restrições fora do score (gating factors).
5. **Entrega de Ranking Auditável:** Entregue ranking ordenado, corte recomendado de capacidade e declare qual evidência empírica mudaria a ordem de priorização. Não use o score para esconder julgamento arbitrário.

## 3. Contratos Tipados Zod (IceRiceSchema)

```typescript
import { z } from "zod";

export const IceItemSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    impact: z.number().min(1).max(10),
    confidence: z.number().min(1).max(10),
    ease: z.number().min(1).max(10),
    score: z.number().nonnegative(),
    evidenceOrRationale: z.string().min(3),
  })
  .strict();

export const RiceItemSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    reach: z.number().positive(),
    impact: z.number().min(0.25).max(3),
    confidence: z.number().min(0.1).max(1.0),
    effort: z.number().positive(),
    score: z.number().nonnegative(),
    evidenceOrRationale: z.string().min(3),
  })
  .strict();

export const TriagemPriorizacaoSchema = z
  .object({
    decisionContext: z.string().min(3),
    framework: z.enum(["ICE", "RICE"]),
    timeHorizon: z.string().min(1),
    items: z.union([z.array(IceItemSchema), z.array(RiceItemSchema)]),
    recommendedCutoffIndex: z.number().int().nonnegative(),
    externalConstraints: z.array(z.string()),
    sensitivityNotes: z.string().min(3),
  })
  .strict();

export type TriagemPriorizacao = z.infer<typeof TriagemPriorizacaoSchema>;
```

## 4. Definition of Done
- Fórmula explícita e cálculo matemático determinístico comprovado.
- Toda nota acima de 5/10 ou 80% embasada em dados históricos ou evidência citada.
- Linha de corte de capacidade delimitada sem ambiguidade.
