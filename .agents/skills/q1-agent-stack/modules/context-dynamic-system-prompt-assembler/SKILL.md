---
name: context-dynamic-system-prompt-assembler
description: "Montador modular de system prompt que compila apenas habilidades e regras relevantes para a intenção detectada."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-dynamic-system-prompt-assembler/SKILL.md
license: MIT
---

# Context Dynamic System Prompt Assembler

Evita o inchaço de system prompts montando dinamicamente apenas os módulos de regras e definições estritamente necessários para o comando recebido.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas com centenas de ferramentas disponíveis em que carregar todas simultaneamente causaria distração ou estouraria limites de tokens.
- **Quando Recusar:** Aplicações de agente único com catálogo estático de apenas uma ou duas funções.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextDynamicSystemPromptAssemblerInputSchema = z.object({
  detectedUserIntent: z.string(),
  availableSkillModules: z.array(z.object({
    moduleId: z.string(),
    intendedActions: z.array(z.string()),
    promptSnippet: z.string()
  })).min(2),
  maxSystemPromptTokens: z.number().int().positive().default(2048)
}).strict();

export const ContextDynamicSystemPromptAssemblerOutputSchema = z.object({
  assembledSystemPrompt: z.string(),
  includedModuleIds: z.array(z.string()),
  excludedModuleIds: z.array(z.string()),
  systemPromptTokens: z.number().int().positive()
}).strict();

export type TContextDynamicSystemPromptAssemblerInput = z.infer<typeof ContextDynamicSystemPromptAssemblerInputSchema>;
export type TContextDynamicSystemPromptAssemblerOutput = z.infer<typeof ContextDynamicSystemPromptAssemblerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Classifica a intenção primária e secundária do comando do usuário.
2. Filtra os módulos do catálogo que contêm ações relacionadas à intenção classificada.
3. Concatena os snippets de prompt dos módulos selecionados com o núcleo de regras canônicas imutáveis.
4. Valida que o prompt montado final reside confortavelmente dentro do orçamento de tokens estipulado.

## 4. Guardrails & Invariantes de Segurança
Regras universais de segurança, modo não interativo e contratos Zod devem ser incluídos em todas as montagens sem exceção.
