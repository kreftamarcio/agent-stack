---
name: context-out-of-domain-guardrail-filter
description: "Filtro de guardrail que detecta perguntas fora do domínio delimitado e aciona recusa elegante no contexto."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-out-of-domain-guardrail-filter/SKILL.md
license: MIT
---

# Context Out Of Domain Guardrail Filter

Intercepta solicitações que fogem do escopo técnico do assistente (questões financeiras, médicas, opiniões pessoais) instruindo o modelo a recusar com clareza.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Assistentes corporativos de propósito específico com escopo estrito de desenvolvimento de software.
- **Quando Recusar:** Modelos generalistas abertos de uso livre e conversação casual.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextOutOfDomainGuardrailFilterInputSchema = z.object({
  userQuery: z.string(),
  permittedDomainTags: z.array(z.string()).default(["SOFTWARE_ENGINEERING", "DATA_PLATFORMS", "DEVOPS"])
}).strict();

export const ContextOutOfDomainGuardrailFilterOutputSchema = z.object({
  isWithinDomain: z.boolean(),
  detectedDomain: z.string(),
  guardrailAction: z.enum(["PROCEED", "REFUSE_ELEGANTLY", "REDIRECT_TO_SCOPE"]),
  refusalTemplate: z.string().optional()
}).strict();

export type TContextOutOfDomainGuardrailFilterInput = z.infer<typeof ContextOutOfDomainGuardrailFilterInputSchema>;
export type TContextOutOfDomainGuardrailFilterOutput = z.infer<typeof ContextOutOfDomainGuardrailFilterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a consulta do usuário identificando o tema central e intenção subjacente.
2. Compara a classificação do tema contra a lista de domínios permitidos na política operacional.
3. Se o tema for estranho ao escopo, define ação como REFUSE_ELEGANTLY e anexa mensagem padronizada.
4. Se estiver dentro do escopo, autoriza o prosseguimento normal para a esteira de execução.

## 4. Guardrails & Invariantes de Segurança
A recusa elegante deve ser firme, objetiva e orientar o usuário sobre as tarefas técnicas suportadas pelo sistema.
