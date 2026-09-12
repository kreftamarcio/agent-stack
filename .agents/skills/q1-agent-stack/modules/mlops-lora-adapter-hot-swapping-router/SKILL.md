---
name: mlops-lora-adapter-hot-swapping-router
description: "Roteamento e troca a quente de adaptadores LoRA sobre um modelo base compartilhado em memória de GPU."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-lora-adapter-hot-swapping-router/SKILL.md
license: MIT
---

# Mlops Lora Adapter Hot Swapping Router

Permite que um único modelo base carregado na VRAM atenda múltiplos domínios ou clientes diferentes aplicando pesos de adaptadores sob demanda.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Arquiteturas multi-tenant onde cada cliente possui especialização própria sem custo de manter instâncias dedicadas.
- **Quando Recusar:** Modelos que exigiram fine-tuning completo de todos os pesos e não utilizam arquitetura LoRA/PEFT.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsLoraAdapterHotSwappingRouterInputSchema = z.object({
  tenantId: z.string(),
  adapterUri: z.string().url(),
  baseModelId: z.string()
}).strict();

export const MlopsLoraAdapterHotSwappingRouterOutputSchema = z.object({
  adapterLoadedInMemory: z.boolean(),
  swapLatencyMs: z.number().nonnegative(),
  activeAdaptersCount: z.number().int().positive()
}).strict();

export type TMlopsLoraAdapterHotSwappingRouterInput = z.infer<typeof MlopsLoraAdapterHotSwappingRouterInputSchema>;
export type TMlopsLoraAdapterHotSwappingRouterOutput = z.infer<typeof MlopsLoraAdapterHotSwappingRouterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Verifica se o adaptador solicitado já reside no cache de VRAM da GPU.
2. Se presente, direciona a inferência para o tensor do adaptador correspondente.
3. Se ausente, descarrega o adaptador menos recentemente utilizado (LRU) e faz streaming dos pesos via PCIe.
4. Executa a inferência com fusão dinâmica de matrizes de rank baixo.

## 4. Guardrails & Invariantes de Segurança
Trocas de adaptador devem utilizar travas atômicas para evitar condições de corrida entre requisições concorrentes.
