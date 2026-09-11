---
name: inventario-ai-bom
description: Inventaria e audita sistemas de IA mapeando agentes, modelos, prompts, Skills, dados, memória, ferramentas, permissões, relações de fluxo e severidade de vulnerabilidades via schema AI-BOM.
category: "Coding, DevOps & Infra"
---

# Q1 Skill: Inventário AI-BOM (Artificial Intelligence Bill of Materials)

## 1. Quando usar (Triggers de Ativação)
- Ative sempre que governança, risco, supply chain ou ownership de agentes, modelos e skills precisarem ser auditados.
- Use para mapear dependências, permissões de ferramentas, exposição de dados e efeitos externos em sistemas de IA.
- Gatilho obrigatório em auditorias de conformidade, pré-lançamento de agentes autônomos e revisões de segurança.

## 2. Metodologia de Mapeamento em 7 Etapas
Mapeie o sistema de IA como componentes conectados, não como um único modelo. Use somente fontes acessíveis e marque ausências como lacunas.

1. **Definir Contexto:** Defina produto, ambiente (`production | staging | dev | sandbox`), owner e finalidade.
2. **Catalogar Ativos:** Liste modelo e versão, prompts/Skills, fontes de contexto, memória, ferramentas, integrações e destinos externos.
3. **Mapear Proveniência & Permissões:** Para cada componente, registre proveniência, licença, versão, dados acessados, permissões, retenção e possibilidade de efeito externo (`externalEffects: boolean`).
4. **Desenhar Grafo de Fluxo:** Desenhe as relações `entrada → contexto → decisão → ação → saída`.
5. **Classificar Exposição:** Classifique a exposição de dados: pública, interna, confidencial, PII ou segredo.
6. **Auditar Gaps & Riscos:** Identifique componente sem owner, versão flutuante, permissão excessiva, origem não aprovada e observabilidade ausente.
7. **Plano de Remediação:** Termine com prioridade (`P0 | P1 | P2 | RADAR`), responsável, evidência e próxima data de verificação.

## 3. Contrato Tipado Zod (AiBomSchema)

```typescript
import { z } from "zod";

export const AiBomComponentTypeSchema = z.enum([
  "model",
  "prompt",
  "skill",
  "data",
  "memory",
  "tool",
  "integration",
]);

export const AiBomSeveritySchema = z.enum(["P0", "P1", "P2", "RADAR"]);

export const AiBomComponentSchema = z
  .object({
    name: z.string().min(1),
    type: AiBomComponentTypeSchema,
    version: z.string().nullable(),
    provenance: z.string().nullable(),
    permissions: z.array(z.string()),
    dataClasses: z.array(z.string()),
    externalEffects: z.boolean(),
  })
  .strict();

export const AiBomRelationSchema = z
  .object({
    from: z.string().min(1),
    to: z.string().min(1),
    data: z.string().min(1),
  })
  .strict();

export const AiBomFindingSchema = z
  .object({
    severity: AiBomSeveritySchema,
    evidence: z.string().min(1),
    action: z.string().min(1),
    owner: z.string().nullable(),
  })
  .strict();

export const AiBomSchema = z
  .object({
    system: z.string().min(1),
    environment: z.string().min(1),
    owner: z.string().nullable(),
    components: z.array(AiBomComponentSchema),
    relations: z.array(AiBomRelationSchema),
    findings: z.array(AiBomFindingSchema),
    gaps: z.array(z.string()),
  })
  .strict();

export type AiBom = z.infer<typeof AiBomSchema>;
```

## 4. Critérios de Rejeição & Hard Gates
- Reprove qualquer inventário baseado em nomes genéricos, modelo sem versão declarada, integração sem escopo delimitado ou risco sem caminho de ataque documentado.
- Procedimento próprio da Q1, adaptado de práticas públicas de AI-BOM e rastreabilidade; nativo no ClickUp e Antigravity IDE, sem MCP ou serviço externo obrigatório.
