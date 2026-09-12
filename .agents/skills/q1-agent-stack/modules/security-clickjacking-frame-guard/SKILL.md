---
name: security-clickjacking-frame-guard
description: "Proteção estrita contra clickjacking combinando diretiva CSP frame-ancestors e cabeçalho X-Frame-Options: DENY."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-clickjacking-frame-guard/SKILL.md
license: MIT
---

# Security Clickjacking Frame Guard

Impede que páginas da aplicação sejam renderizadas dentro de tags iframe, frame ou object em sites não autorizados, prevenindo ataques de sequestro de clique.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Telas sensíveis de checkout, configurações de perfil, autenticação e aprovação de transações.
- **Quando Recusar:** Widgets intencionalmente projetados para incorporação pública em domínios de terceiros com autorização explícita.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityClickjackingFrameGuardInputSchema = z.object({
  targetRoute: z.string(),
  allowedEmbeddingAncestors: z.array(z.string()).default([])
}).strict();

export const SecurityClickjackingFrameGuardOutputSchema = z.object({
  xFrameOptionsValue: z.enum(["DENY", "SAMEORIGIN"]),
  cspFrameAncestorsValue: z.string(),
  isProtected: z.boolean()
}).strict();

export type TSecurityClickjackingFrameGuardInput = z.infer<typeof SecurityClickjackingFrameGuardInputSchema>;
export type TSecurityClickjackingFrameGuardOutput = z.infer<typeof SecurityClickjackingFrameGuardOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Verifica se a rota alvo admite ou não incorporação por sites parceiros.
2. Se nenhuma incorporação for permitida, define X-Frame-Options como DENY e CSP frame-ancestors 'none'.
3. Se parceiros específicos forem autorizados, constrói a diretiva frame-ancestors listando os domínios explícitos.
4. Injeta os cabeçalhos nas respostas HTTP impedindo a manipulação de cliques por sobreposição visual.

## 4. Guardrails & Invariantes de Segurança
Proibido omitir proteções contra clickjacking em páginas que executem alterações de estado ou transferências financeiras.
