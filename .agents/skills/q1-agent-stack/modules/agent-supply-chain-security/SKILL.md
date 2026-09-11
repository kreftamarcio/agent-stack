---
name: agent-supply-chain-security
description: Firewall de segurança para supply-chain de IA, verificação de ferramentas MCP, logs de auditoria criptográfica imutáveis e benchmark de robustez adversarial.
category: "Security & Compliance"
---

# Q1 Skill: Agent Supply-Chain Security & Audit Guard

## 1. Visão Geral
Protege a infraestrutura de agentes contra injeção de prompts indiretos, envenenamento de ferramentas MCP, dependências maliciosas e alterações não auditadas em regras ou código.

## 2. Padrões de Segurança
1. **Firewall de Ferramentas MCP:**
   - Inspeção estrita de schemas de ferramentas e sanitização de payloads de entrada e saída.
2. **Audit Chain Criptográfica:**
   - Encadeamento de hashes SHA-256 de todas as decisões tomadas pelos agentes para garantir não-repúdio e detecção de adulteração.
3. **Modelagem de Ameaças STRIDE Automatizada:**
   - Identificação contínua de superfícies de ataque em diagramas e fluxos de dados.
4. **Benchmarking Adversarial Contínuo:**
   - Testes de estresse com cenários de jailbreak e evasão via benchmark nativo.

## 3. Schema de Auditoria (Zod)
```typescript
import { z } from "zod";

export const AuditBlockSchema = z.object({
  blockIndex: z.number().int().nonnegative(),
  previousHash: z.string().length(64),
  actionName: z.string(),
  actorId: z.string(),
  payloadHash: z.string().length(64),
  timestamp: z.string().datetime(),
  currentHash: z.string().length(64),
});
```

## 4. Pacotes Monorepo Conectados
- [`@q1digital/agent-supply-chain-firewall`](packages/security/agent-supply-chain-firewall)
- [`@q1digital/q1-agent-adversarial-bench`](packages/security/q1-agent-adversarial-bench)
- [`@q1digital/audit-chain`](packages/security/audit-chain)
- [`@q1digital/threat-modeler`](packages/security/threat-modeler)
- [`@q1digital/policy-engine`](packages/security/policy-engine)
- [`@q1digital/input-sanitizer`](packages/security/input-sanitizer)


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de agent-supply-chain-security.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
