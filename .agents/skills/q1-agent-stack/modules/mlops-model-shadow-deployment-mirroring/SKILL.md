---
name: mlops-model-shadow-deployment-mirroring
description: "Roteamento e espelhamento de tráfego de produção para modelo sombra (Shadow Deployment) com comparação assíncrona de latência e saída."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-shadow-deployment-mirroring/SKILL.md
license: MIT
---

# Mlops Model Shadow Deployment Mirroring

Duplica requisições reais sem afetar o usuário final, enviando cópia para o modelo candidato para validar estabilidade operacional em escala real.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Validação pré-lançamento de novas versões de modelos antes de expô-las ao tráfego do usuário.
- **Quando Recusar:** Sistemas de escrita com efeitos colaterais mutáveis em banco de dados compartilhado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelShadowDeploymentMirroringInputSchema = z.object({
  primaryModelEndpoint: z.string().url(),
  shadowModelEndpoint: z.string().url(),
  payload: z.record(z.any())
}).strict();

export const MlopsModelShadowDeploymentMirroringOutputSchema = z.object({
  primaryResponse: z.record(z.any()),
  shadowSucceeded: z.boolean(),
  latencyDeltaMs: z.number(),
  divergenceDetected: z.boolean()
}).strict();

export type TMlopsModelShadowDeploymentMirroringInput = z.infer<typeof MlopsModelShadowDeploymentMirroringInputSchema>;
export type TMlopsModelShadowDeploymentMirroringOutput = z.infer<typeof MlopsModelShadowDeploymentMirroringOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Dispara a chamada para o modelo primário em rota crítica síncrona.
2. Dispara paralelamente de forma não bloqueante a chamada para o modelo sombra.
3. Retorna a resposta primária imediatamente ao cliente.
4. Grava logs comparativos de performance e saída entre ambos os modelos.

## 4. Guardrails & Invariantes de Segurança
Falhas no modelo sombra nunca devem impactar a latência ou o sucesso da requisição do modelo primário.
