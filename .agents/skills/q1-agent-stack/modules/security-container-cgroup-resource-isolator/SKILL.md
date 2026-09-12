---
name: security-container-cgroup-resource-isolator
description: "Verificação e aplicação de limites estritos de cgroups v2, no-new-privileges e remoção de capabilities Linux em contêineres."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-container-cgroup-resource-isolator/SKILL.md
license: MIT
---

# Security Container Cgroup Resource Isolator

Inspeciona especificações de pods Kubernetes e contêineres Docker garantindo isolamento de CPU, memória, descarte de capabilities perigosas e rootless execution.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Hardening de imagens de contêiner e clusters Kubernetes em produção.
- **Quando Recusar:** Contêineres de infraestrutura especializados de baixo nível (como CNI ou storage plugins de nó) que demandam permissões de host.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityContainerCgroupResourceIsolatorInputSchema = z.object({
  containerSecurityContextJson: z.string(),
  targetEnvironment: z.enum(["KUBERNETES", "DOCKER_COMPOSE", "ECS"])
}).strict();

export const SecurityContainerCgroupResourceIsolatorOutputSchema = z.object({
  isCompliant: z.boolean(),
  droppedCapabilities: z.array(z.string()),
  readOnlyRootFilesystemEnforced: z.boolean(),
  runAsNonRootEnforced: z.boolean()
}).strict();

export type TSecurityContainerCgroupResourceIsolatorInput = z.infer<typeof SecurityContainerCgroupResourceIsolatorInputSchema>;
export type TSecurityContainerCgroupResourceIsolatorOutput = z.infer<typeof SecurityContainerCgroupResourceIsolatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a configuração do SecurityContext do contêiner.
2. Verifica se runAsNonRoot é true e se o UID configurado é diferente de zero (rootless).
3. Confirma se todas as Linux capabilities foram descartadas (drop: ['ALL']) e apenas necessárias readicionadas.
4. Verifica se allowPrivilegeEscalation é falso e readOnlyRootFilesystem é verdadeiro.

## 4. Guardrails & Invariantes de Segurança
Contêineres rodando como root ou com privilégios de escalonamento habilitados devem ser bloqueados pelo admission controller.
