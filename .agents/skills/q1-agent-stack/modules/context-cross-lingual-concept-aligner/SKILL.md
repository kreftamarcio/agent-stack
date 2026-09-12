---
name: context-cross-lingual-concept-aligner
description: "Alinhamento semântico interlínguas de conceitos técnicos em prompts multilíngues para evitar degradação de raciocínio."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-cross-lingual-concept-aligner/SKILL.md
license: MIT
---

# Context Cross Lingual Concept Aligner

Mapeia termos técnicos em português ou outros idiomas para seus conceitos e vocabulários canônicos em inglês mantendo a fidelidade operacional de chamadas de funções.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Comandos de usuários em português ou espanhol interagindo com ferramentas e SDKs escritos com terminologia em inglês.
- **Quando Recusar:** Conversações em língua única homogênea sem interfaces técnicas bilíngues.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextCrossLingualConceptAlignerInputSchema = z.object({
  userInputNativeLanguage: z.string(),
  sourceLanguageCode: z.string().default("pt-BR"),
  targetSystemTermList: z.array(z.string()).min(1)
}).strict();

export const ContextCrossLingualConceptAlignerOutputSchema = z.object({
  alignedContextString: z.string(),
  conceptMappingsApplied: z.record(z.string()),
  translationFidelityScore: z.number().min(0).max(1)
}).strict();

export type TContextCrossLingualConceptAlignerInput = z.infer<typeof ContextCrossLingualConceptAlignerInputSchema>;
export type TContextCrossLingualConceptAlignerOutput = z.infer<typeof ContextCrossLingualConceptAlignerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica expressões técnicas e comandos idiomáticos no texto de entrada do usuário.
2. Realiza o casamento semântico com os identificadores equivalentes do catálogo de ferramentas.
3. Constrói um contexto de ponte anotando os termos em português com suas correspondências técnicas formais.
4. Permite que o modelo raciocine no idioma de origem sem perder a precisão na invocação das APIs em inglês.

## 4. Guardrails & Invariantes de Segurança
Não substituir nomes próprios de entidades, variáveis ou identificadores literais durante o alinhamento de conceitos.
