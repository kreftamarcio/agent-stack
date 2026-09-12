---
name: security-cloud-iam-least-privilege-analyzer
description: "Análise estática de políticas IAM identificando concessões com curinga (*), escalonamento de privilégio e propondo menor privilégio."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-cloud-iam-least-privilege-analyzer/SKILL.md
license: MIT
---

# Security Cloud Iam Least Privilege Analyzer

Audita declarações de permissão JSON de provedores cloud detectando ações perigosas como iam:PassRole, s3:* ou AdministratorAccess concedidas indevidamente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Revisão de infraestrutura como código (Terraform, CloudFormation, Bicep) e auditorias de postura de segurança em nuvem (CSPM).
- **Quando Recusar:** Monitoramento em tempo real de tráfego de rede VPC ou logs de DNS.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityCloudIamLeastPrivilegeAnalyzerInputSchema = z.object({
  policyDocumentJson: z.string(),
  cloudProvider: z.enum(["AWS", "GCP", "AZURE"]),
  targetRoleType: z.enum(["SERVICE_ACCOUNT", "WORKLOAD_IDENTITY", "USER_MANAGED"])
}).strict();

export const SecurityCloudIamLeastPrivilegeAnalyzerOutputSchema = z.object({
  hasWildcardAction: z.boolean(),
  hasPrivilegeEscalationRisk: z.boolean(),
  overprivilegedStatements: z.array(z.string()),
  leastPrivilegePolicyRecommendation: z.string()
}).strict();

export type TSecurityCloudIamLeastPrivilegeAnalyzerInput = z.infer<typeof SecurityCloudIamLeastPrivilegeAnalyzerInputSchema>;
export type TSecurityCloudIamLeastPrivilegeAnalyzerOutput = z.infer<typeof SecurityCloudIamLeastPrivilegeAnalyzerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Desserializa a política de controle de acesso analisando cada bloco 'Statement'.
2. Identifica o uso de Action: '*' ou Resource: '*' em contextos de escrita ou delegação de credenciais.
3. Mapeia se as ações permitem atualização de políticas ou anexo de roles com privilégios elevados.
4. Produz documento de política sanitizado contendo apenas as permissões estritamente necessárias.

## 4. Guardrails & Invariantes de Segurança
Nenhum pipeline de produção pode aprovar políticas IAM que concedam '*' irrestrito em recursos críticos.
