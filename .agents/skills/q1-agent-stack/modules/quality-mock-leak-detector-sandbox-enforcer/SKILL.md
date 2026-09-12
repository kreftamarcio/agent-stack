---
name: quality-mock-leak-detector-sandbox-enforcer
description: "Auditoria e contenção de vazamentos de mocks e espionagens (spies) entre testes unitários sequenciais."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-mock-leak-detector-sandbox-enforcer/SKILL.md
license: MIT
---

# Quality Mock Leak Detector Sandbox Enforcer

Inspeciona o ambiente global de testes detectando funções que permaneceram mockadas ou interceptores de rede não restaurados que possam contaminar suítes subsequentes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Suítes de testes com execução concorrente ou arquivos de teste interdependentes com falhas misteriosas de ordem.
- **Quando Recusar:** Testes herméticos rodando em processos de subprocesso completamente isolados por design.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityMockLeakDetectorSandboxEnforcerInputSchema = z.object({
  testFilePath: z.string(),
  interceptedModulesList: z.array(z.string())
}).strict();

export const QualityMockLeakDetectorSandboxEnforcerOutputSchema = z.object({
  leakDetected: z.boolean(),
  unrestoredMocks: z.array(z.string()),
  sandboxClean: z.boolean()
}).strict();

export type TQualityMockLeakDetectorSandboxEnforcerInput = z.infer<typeof QualityMockLeakDetectorSandboxEnforcerInputSchema>;
export type TQualityMockLeakDetectorSandboxEnforcerOutput = z.infer<typeof QualityMockLeakDetectorSandboxEnforcerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Registra os protótipos originais de funções globais e módulos do sistema antes do início da suíte.
2. Executa a suíte de testes com os mocks definidos.
3. Ao término de cada bloco de teste, compara os descritores de propriedade atuais com a tabela original.
4. Emite falha imediata se detectar qualquer mock ou spy que não tenha sido resetado.

## 4. Guardrails & Invariantes de Segurança
Impor verificação no hook global de finalização de arquivo com aborto automático da execução em caso de vazamento.
