---
name: security-kms-envelope-encryption
description: "Criptografia de envelope com chaves de dados efêmeras encapsuladas por chave mestra de KMS com auditoria imutável."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-kms-envelope-encryption/SKILL.md
license: MIT
---

# Security Kms Envelope Encryption

Gera chave de dados simétrica (DEK) para criptografar grandes volumes de dados localmente e encapsula a DEK com chave mestra gerenciada em HSM (KMS).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Criptografia de arquivos em repouso, bancos de dados, backups e armazenamento seguro de anexos.
- **Quando Recusar:** Criptografia de pequenas strings de sessão onde a invocação direta do KMS é mais econômica.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityKmsEnvelopeEncryptionInputSchema = z.object({
  plainDataBytes: z.string(),
  kmsKeyId: z.string(),
  encryptionContext: z.record(z.string())
}).strict();

export const SecurityKmsEnvelopeEncryptionOutputSchema = z.object({
  encryptedDataBytes: z.string(),
  encryptedDekBytes: z.string(),
  algorithm: z.literal("AES_256_GCM"),
  auditLogged: z.boolean()
}).strict();

export type TSecurityKmsEnvelopeEncryptionInput = z.infer<typeof SecurityKmsEnvelopeEncryptionInputSchema>;
export type TSecurityKmsEnvelopeEncryptionOutput = z.infer<typeof SecurityKmsEnvelopeEncryptionOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Solicita ao serviço KMS a geração de uma chave de criptografia de dados (DEK) retornando versão em texto claro e criptografada.
2. Criptografa o payload localmente utilizando a DEK em texto claro com AES-256-GCM e contexto autenticado.
3. Zera imediatamente a DEK em texto claro da memória.
4. Persiste o payload criptografado juntamente com a DEK criptografada e metadados de contexto.

## 4. Guardrails & Invariantes de Segurança
A chave DEK em texto claro nunca deve ser persistida em disco ou registrada em logs sob nenhuma circunstância.
