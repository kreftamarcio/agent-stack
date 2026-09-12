---
name: anti-hallucination-structured-quote-exactness-verifier
description: "Comparador determinístico de citações diretas entre aspas contra o texto original garantindo exatidão caractere a caractere."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-structured-quote-exactness-verifier/SKILL.md
license: MIT
---

# Anti Hallucination Structured Quote Exactness Verifier

Impede que o modelo parafraseie ou altere trechos que apresentou entre aspas como se fossem transcrição literal.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Verificação de citações de depoimentos, transcrições jurídicas, leis e referências bibliográficas literais.
- **Quando Recusar:** Paráfrases explícitas sem uso de aspas literais.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationStructuredQuoteExactnessVerifierInputSchema = z.object({
  quotedText: z.string(),
  originalDocumentText: z.string()
}).strict();

export const AntiHallucinationStructuredQuoteExactnessVerifierOutputSchema = z.object({
  isExactMatch: z.boolean(),
  characterDiff: z.string().nullable(),
  levenshteinDistance: z.number().int().nonnegative()
}).strict();

export type TAntiHallucinationStructuredQuoteExactnessVerifierInput = z.infer<typeof AntiHallucinationStructuredQuoteExactnessVerifierInputSchema>;
export type TAntiHallucinationStructuredQuoteExactnessVerifierOutput = z.infer<typeof AntiHallucinationStructuredQuoteExactnessVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza apenas espaçamentos simples e quebras de linha em ambos os textos.
2. Executa busca exata de substring da citação dentro do documento original.
3. Se não encontrar correspondência idêntica, calcula a distância de edição e aponta palavras alteradas.
4. Sinaliza citação adulterada se houver divergência léxica.

## 4. Guardrails & Invariantes de Segurança
Toda citação entre aspas que divirja do texto original deve ser corrigida ou convertida em paráfrase declarada.
