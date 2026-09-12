---
name: security-insecure-deserialization-gadget-guard
description: "Validação estrutural de payloads de serialização com schemas fechados e proibição de polimorfismo de classes arbitrário."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-insecure-deserialization-gadget-guard/SKILL.md
license: MIT
---

# Security Insecure Deserialization Gadget Guard

Neutraliza vulnerabilidades de deserialização insegura impondo validação estrita de tipos e schemas estáticos em dados JSON/YAML/Protobuf.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processamento de webhooks de terceiros, mensagens de barramentos Kafka/RabbitMQ e sessões de estado distribuído.
- **Quando Recusar:** Comunicação estritamente interna com tipos primitivos imutáveis pré-compilados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityInsecureDeserializationGadgetGuardInputSchema = z.object({
  rawPayload: z.string(),
  format: z.enum(["JSON", "YAML", "PROTOBUF"]),
  targetSchemaName: z.string(),
  allowDynamicClasses: z.literal(false).default(false)
}).strict();

export const SecurityInsecureDeserializationGadgetGuardOutputSchema = z.object({
  isValid: z.boolean(),
  deserializedObject: z.record(z.any()).optional(),
  rejectedGadgets: z.array(z.string()),
  safetyEnforced: z.boolean()
}).strict();

export type TSecurityInsecureDeserializationGadgetGuardInput = z.infer<typeof SecurityInsecureDeserializationGadgetGuardInputSchema>;
export type TSecurityInsecureDeserializationGadgetGuardOutput = z.infer<typeof SecurityInsecureDeserializationGadgetGuardOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Examina a string bruta do payload identificando campos perigosos como '__proto__', 'constructor' ou tags de tipo customizado.
2. Bloqueia a execução se detectar referências a classes dinâmicas ou gadget chains conhecidas.
3. Aplica parser estrito que proíbe instanciação de tipos desconhecidos.
4. Valida a estrutura resultante contra schema Zod fechado sem propriedades extras.

## 4. Guardrails & Invariantes de Segurança
Nunca utilizar funções como eval(), pickle.loads() ou yaml.load(Loader=Loader) sem deserializadores seguros.
