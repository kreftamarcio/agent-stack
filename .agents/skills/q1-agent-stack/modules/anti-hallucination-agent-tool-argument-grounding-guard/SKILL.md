---
name: anti-hallucination-agent-tool-argument-grounding-guard
description: "Validação e ancoragem de argumentos de ferramentas externas (tool calls) antes do disparo de requisições a APIs reais."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-agent-tool-argument-grounding-guard/SKILL.md
license: MIT
---

# Anti Hallucination Agent Tool Argument Grounding Guard

Verifica se os IDs, URLs e parâmetros que o agente deseja passar para as ferramentas existem no contexto ou foram alucinados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes autônomos com permissão de execução de chamadas de API, mutações de banco e envio de mensagens.
- **Quando Recusar:** Chamadas read-only idempotentes em ambientes de staging simulados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationAgentToolArgumentGroundingGuardInputSchema = z.object({
  toolName: z.string(),
  proposedArguments: z.record(z.any()),
  availableContextEntities: z.array(z.string())
}).strict();

export const AntiHallucinationAgentToolArgumentGroundingGuardOutputSchema = z.object({
  argumentsGrounded: z.boolean(),
  hallucinatedArguments: z.array(z.string()),
  canExecute: z.boolean()
}).strict();

export type TAntiHallucinationAgentToolArgumentGroundingGuardInput = z.infer<typeof AntiHallucinationAgentToolArgumentGroundingGuardInputSchema>;
export type TAntiHallucinationAgentToolArgumentGroundingGuardOutput = z.infer<typeof AntiHallucinationAgentToolArgumentGroundingGuardOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa os valores de cada argumento proposto pelo agente.
2. Verifica se identificadores únicos, emails ou caminhos têm presença explícita no contexto disponível.
3. Se o modelo inventou um UUID ou email não mencionado, bloqueia a chamada de ferramenta.
4. Retorna erro estruturado para o agente informando o argumento inválido.

## 4. Guardrails & Invariantes de Segurança
Proibido disparar chamadas externas com parâmetros críticos forjados ou deduzidos sem comprovação prévia.
