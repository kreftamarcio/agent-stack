---
name: automation-n8n-deterministic-node-validator
description: "Validador estático e em tempo de execução de nós n8n para garantia de idempotência e tipagem de entrada/saída."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-n8n-deterministic-node-validator/SKILL.md
license: MIT
---

# Automation N8N Deterministic Node Validator

Inspeciona definições de workflow n8n (JSON) identificando nós com efeitos colaterais não-idempotentes, variáveis dinâmicas em cabeçalhos de requisição e caminhos de fallback ausentes, assegurando execução determinística.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditoria e implantação de pipelines de automação n8n em ambientes de produção.
- **Quando Recusar:** Fluxos efêmeros interativos manuais sem conexão a bases ou APIs externas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationN8nDeterministicNodeValidatorInputSchema = z.object({
  workflowJson: z.string(),
  strictIdempotencyCheck: z.boolean().default(true),
  allowedUntypedNodes: z.array(z.string()).default([])
}).strict();

export const AutomationN8nDeterministicNodeValidatorOutputSchema = z.object({
  isValid: z.boolean(),
  deterministicScore: z.number().min(0).max(100),
  detectedFlaws: z.array(z.string()),
  normalizedNodesCount: z.number().int().nonnegative()
}).strict();

export type TAutomationN8nDeterministicNodeValidatorInput = z.infer<typeof AutomationN8nDeterministicNodeValidatorInputSchema>;
export type TAutomationN8nDeterministicNodeValidatorOutput = z.infer<typeof AutomationN8nDeterministicNodeValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Faz o parsing do JSON do fluxo e mapeia todos os nós ativos e suas conexões direcionadas.
2. Inspeciona parâmetros de nós HTTP e banco de dados verificando chaves de idempotência e timeouts.
3. Valida se todo nó terminal possui tratamento de erro conectado a fluxo de compensação ou DLQ.
4. Emite relatório de conformidade bloqueando ativação se houver violação crítica de determinismo.

## 4. Guardrails & Invariantes de Segurança
Bloquear ativação de fluxos n8n que façam mutações externas sem chave de idempotência explícita.
