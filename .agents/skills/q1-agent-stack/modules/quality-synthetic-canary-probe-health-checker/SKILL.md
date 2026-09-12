---
name: quality-synthetic-canary-probe-health-checker
description: "Sondas sintéticas canárias para validação contínua de rotas críticas em ambiente de produção."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-synthetic-canary-probe-health-checker/SKILL.md
license: MIT
---

# Quality Synthetic Canary Probe Health Checker

Executa jornadas sintéticas automatizadas periodicamente simulando o fluxo de ponta a ponta do usuário para detectar degradações antes dos alertas de clientes reais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Monitoramento sintético contínuo de login, navegação de produtos e conclusão de compras.
- **Quando Recusar:** Ambientes locais de desenvolvimento sem rotas públicas ativas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualitySyntheticCanaryProbeHealthCheckerInputSchema = z.object({
  probeTargetUrl: z.string().url(),
  syntheticCredentialsId: z.string(),
  checkIntervalSeconds: z.number().int().positive().default(60)
}).strict();

export const QualitySyntheticCanaryProbeHealthCheckerOutputSchema = z.object({
  probeStatus: z.enum(["HEALTHY", "DEGRADED", "DOWN"]),
  responseTimeMs: z.number().nonnegative(),
  stepResults: z.array(z.object({ stepName: z.string(), passed: z.boolean() })),
  incidentTriggered: z.boolean()
}).strict();

export type TQualitySyntheticCanaryProbeHealthCheckerInput = z.infer<typeof QualitySyntheticCanaryProbeHealthCheckerInputSchema>;
export type TQualitySyntheticCanaryProbeHealthCheckerOutput = z.infer<typeof QualitySyntheticCanaryProbeHealthCheckerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Dispara a jornada sintética utilizando credenciais dedicadas de monitoramento não produtivo.
2. Percorre as telas e endpoints do fluxo validando respostas HTTP e seletores visuais essenciais.
3. Mede a latência de cada etapa da transação computando o tempo total de resposta.
4. Se duas sondas consecutivas falharem, aciona alerta de alta prioridade na esteira de suporte.

## 4. Guardrails & Invariantes de Segurança
Marcar todas as ações da sonda com cabeçalho indicativo evitando poluição de métricas de negócio.
