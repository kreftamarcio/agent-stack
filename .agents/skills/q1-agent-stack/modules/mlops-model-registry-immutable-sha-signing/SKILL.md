---
name: mlops-model-registry-immutable-sha-signing
description: "Assinatura criptográfica e trava imutável de pesos de modelos em Model Registry impedindo adulteração de checkpoints."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-registry-immutable-sha-signing/SKILL.md
license: MIT
---

# Mlops Model Registry Immutable Sha Signing

Calcula o hash SHA-256 de todos os shards de tensores e assina com chave de infraestrutura antes de transitar o modelo para status 'Production'.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Lançamento oficial de versões de modelos em registries corporativos.
- **Quando Recusar:** Checkpoints intermediários efêmeros salvos a cada época de treino.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelRegistryImmutableShaSigningInputSchema = z.object({
  modelRegistryUri: z.string().url(),
  weightsFiles: z.array(z.string()).min(1),
  signerIdentity: z.string()
}).strict();

export const MlopsModelRegistryImmutableShaSigningOutputSchema = z.object({
  manifestSignature: z.string(),
  isIntegrityVerified: z.boolean(),
  signedAt: z.string().datetime()
}).strict();

export type TMlopsModelRegistryImmutableShaSigningInput = z.infer<typeof MlopsModelRegistryImmutableShaSigningInputSchema>;
export type TMlopsModelRegistryImmutableShaSigningOutput = z.infer<typeof MlopsModelRegistryImmutableShaSigningOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Computa o digest SHA-256 independente de cada arquivo de pesos (.safetensors, .bin).
2. Gera o digest combinado em árvore de Merkle.
3. Assina o digest com a chave privada de infraestrutura de MLOps.
4. Grava os metadados no Model Registry com trava de escrita permanente.

## 4. Guardrails & Invariantes de Segurança
Modelos com discrepância de hash de pesos têm seu deployment imediatamente bloqueado.
