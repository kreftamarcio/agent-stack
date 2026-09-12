---
name: security-xml-entity-xxe-prevention
description: "Desativação determinística de DTDs externos e resolução de entidades de parâmetros em parsers XML para neutralização de ataques XXE."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-xml-entity-xxe-prevention/SKILL.md
license: MIT
---

# Security Xml Entity Xxe Prevention

Configura parsers XML para ignorar resoluções de entidades externas (SYSTEM/PUBLIC) e DTDs inline, prevenindo vazamento de arquivos locais e SSRF via XML.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processamento de notas fiscais XML (NF-e), arquivos SAML, feeds RSS e documentos SVG enviados por usuários.
- **Quando Recusar:** Parsers de formatos estritamente sem entidades como JSON ou CBOR.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityXmlEntityXxePreventionInputSchema = z.object({
  rawXmlString: z.string(),
  parserEngine: z.enum(["DOM_PARSER", "SAX_PARSER", "LIBXML2"])
}).strict();

export const SecurityXmlEntityXxePreventionOutputSchema = z.object({
  isSafe: z.boolean(),
  externalEntitiesDisabled: z.boolean(),
  containsXxeIndicators: z.boolean(),
  sanitizedXml: z.string()
}).strict();

export type TSecurityXmlEntityXxePreventionInput = z.infer<typeof SecurityXmlEntityXxePreventionInputSchema>;
export type TSecurityXmlEntityXxePreventionOutput = z.infer<typeof SecurityXmlEntityXxePreventionOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona a string XML procurando palavras-chave <!DOCTYPE, <!ENTITY SYSTEM ou referências a entidades externas.
2. Aplica configurações no parser desabilitando FEATURE_EXTERNAL_GENERAL_ENTITIES e FEATURE_EXTERNAL_PARAMETER_ENTITIES.
3. Desativa o carregamento de DTDs externos (disallow-doctype-decl).
4. Executa a leitura do XML com segurança fail-closed perante qualquer entidade não resolvida.

## 4. Guardrails & Invariantes de Segurança
Proibido processar documentos XML sem desativação explícita de DTDs e entidades externas no parser.
