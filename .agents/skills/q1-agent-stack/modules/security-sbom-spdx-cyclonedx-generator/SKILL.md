---
name: security-sbom-spdx-cyclonedx-generator
description: "Geração determinística de Software Bill of Materials (SBOM) nos padrões CycloneDX e SPDX com hash criptográfico de cada dependência."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-sbom-spdx-cyclonedx-generator/SKILL.md
license: MIT
---

# Security Sbom Spdx Cyclonedx Generator

Analisa árvores de dependências e arquivos de lock (package-lock.json, poetry.lock, Cargo.lock) gerando manifesto formal de inventário de componentes de software.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Atendimento a exigências de conformidade de supply-chain, auditorias de segurança e governança de releases.
- **Quando Recusar:** Ambientes descartáveis de teste sem empacotamento ou publicação de artefatos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecuritySbomSpdxCyclonedxGeneratorInputSchema = z.object({
  manifestFilePath: z.string(),
  outputStandard: z.enum(["CycloneDX_JSON_1_5", "SPDX_JSON_2_3"]),
  includeTransitiveDeps: z.boolean().default(true)
}).strict();

export const SecuritySbomSpdxCyclonedxGeneratorOutputSchema = z.object({
  sbomJsonString: z.string(),
  totalPackagesCount: z.number().int().positive(),
  componentsSha256Digest: z.string().regex(/^[0-9a-f]{64}$/),
  specCompliance: z.string()
}).strict();

export type TSecuritySbomSpdxCyclonedxGeneratorInput = z.infer<typeof SecuritySbomSpdxCyclonedxGeneratorInputSchema>;
export type TSecuritySbomSpdxCyclonedxGeneratorOutput = z.infer<typeof SecuritySbomSpdxCyclonedxGeneratorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Realiza a leitura e parsing estrito dos arquivos de lock de dependências.
2. Computa o hash criptográfico SHA-256 e extrai o identificador de licença SPDX de cada pacote.
3. Mapeia a hierarquia de dependências diretas e transitivas construindo o grafo de composição.
4. Serializa o manifesto de componentes no formato padronizado selecionado.

## 4. Guardrails & Invariantes de Segurança
Componentes sem hash criptográfico de integridade ou com procedência desconhecida devem ser destacados com alerta crítico.
