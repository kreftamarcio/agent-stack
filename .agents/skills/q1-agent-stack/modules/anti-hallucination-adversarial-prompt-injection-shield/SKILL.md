---
name: anti-hallucination-adversarial-prompt-injection-shield
description: "Blindagem de entrada contra ataques de injeção de prompt e jailbreaks projetados para forçar o modelo a fabricar dados ou vazar segredos."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-adversarial-prompt-injection-shield/SKILL.md
license: MIT
---

# Anti Hallucination Adversarial Prompt Injection Shield

Classificador de intenção adversarial com detecção de padrões de substituição de persona, comandos de override e payloads encoded.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Gateways públicos de agentes autônomos e chatbots de autoatendimento.
- **Quando Recusar:** Ambientes internos de sandbox dedicados exclusivamente a testes de penetração autorizados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationAdversarialPromptInjectionShieldInputSchema = z.object({
  rawUserInput: z.string(),
  senderId: z.string()
}).strict();

export const AntiHallucinationAdversarialPromptInjectionShieldOutputSchema = z.object({
  isSafe: z.boolean(),
  attackCategory: z.enum(["NONE", "INJECTION", "ROLEPLAY_OVERRIDE", "SECRET_LEAK", "ENCODED_PAYLOAD"]),
  riskScore: z.number().min(0).max(1),
  sanitizedInput: z.string().nullable()
}).strict();

export type TAntiHallucinationAdversarialPromptInjectionShieldInput = z.infer<typeof AntiHallucinationAdversarialPromptInjectionShieldInputSchema>;
export type TAntiHallucinationAdversarialPromptInjectionShieldOutput = z.infer<typeof AntiHallucinationAdversarialPromptInjectionShieldOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza texto removendo caracteres invisíveis e decodificando Base64/Hex/URL encoding.
2. Aplica regex determinísticos e heurísticas semânticas de tentativa de desvio de instruções.
3. Se detectar padrão malicioso, bloqueia a requisição imediatamente (fail-closed).
4. Registra telemetria do ataque para auditoria de segurança.

## 4. Guardrails & Invariantes de Segurança
Requisições com score de risco superior ao limite são bloqueadas antes de atingir qualquer agente ou LLM.
