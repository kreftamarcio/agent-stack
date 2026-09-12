---
name: mlops-model-sbom-ai-bill-of-materials
description: "Geração automatizada de Software Bill of Materials para IA (AI-BOM) mapeando dependências, pesos, datasets e licenças."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-sbom-ai-bill-of-materials/SKILL.md
license: MIT
---

# Mlops Model Sbom Ai Bill Of Materials

Gera manifesto padronizado compatível com CycloneDX/SPDX detalhando a procedência de cada componente de software e modelo de machine learning.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Homologação de conformidade regulatória, auditoria de segurança de supply-chain e inventário de modelos corporativos.
- **Quando Recusar:** Scripts temporários de análise de dados sem artefatos publicados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelSbomAiBillOfMaterialsInputSchema = z.object({
  modelName: z.string(),
  modelVersion: z.string(),
  baseWeightsUri: z.string().url(),
  licenseSpdx: z.string()
}).strict();

export const MlopsModelSbomAiBillOfMaterialsOutputSchema = z.object({
  sbomJson: z.record(z.any()),
  sbomSha256: z.string().regex(/^[0-9a-f]{64}$/),
  complianceApproved: z.boolean()
}).strict();

export type TMlopsModelSbomAiBillOfMaterialsInput = z.infer<typeof MlopsModelSbomAiBillOfMaterialsInputSchema>;
export type TMlopsModelSbomAiBillOfMaterialsOutput = z.infer<typeof MlopsModelSbomAiBillOfMaterialsOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Escaneia os componentes da pilha de modelo (tokenizers, pesos, checkpoints LoRA, bibliotecas de runtime).
2. Valida licenças SPDX de cada dependência.
3. Compila o documento SBOM em JSON estruturado imutável.
4. Assina o digest SHA-256 do manifesto para preservação auditável.

## 4. Guardrails & Invariantes de Segurança
Proibido promover modelos para release de produção sem manifesto AI-BOM homologado.
