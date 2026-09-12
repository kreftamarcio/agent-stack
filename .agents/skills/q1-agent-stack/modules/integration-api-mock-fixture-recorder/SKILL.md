---
name: integration-api-mock-fixture-recorder
description: "Gravação e reprodução determinística de interações HTTP externas para geração de fixtures de testes de integração."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-api-mock-fixture-recorder/SKILL.md
license: MIT
---

# Integration Api Mock Fixture Recorder

Intercepta requisições de rede efetuadas durante testes de integração, gravando corpos e cabeçalhos em arquivos de fixture serializados para permitir execução contínua de suítes sem necessidade de acesso à internet.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Construção de suítes de testes determinísticas para pipelines de CI/CD sem dependência de APIs externas.
- **Quando Recusar:** Testes de fumaça de produção ou validação de saúde de ambiente em tempo real.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationApiMockFixtureRecorderInputSchema = z.object({
  targetRequestUrl: z.string().url(),
  recordMode: z.enum(['RECORD', 'REPLAY']),
  fixtureFilePath: z.string(),
  maskSensitiveHeaders: z.array(z.string()).default(['Authorization', 'Cookie'])
}).strict();

export const IntegrationApiMockFixtureRecorderOutputSchema = z.object({
  fixtureGenerated: z.boolean(),
  interactionHash: z.string(),
  isReplayMatched: z.boolean()
}).strict();

export type TIntegrationApiMockFixtureRecorderInput = z.infer<typeof IntegrationApiMockFixtureRecorderInputSchema>;
export type TIntegrationApiMockFixtureRecorderOutput = z.infer<typeof IntegrationApiMockFixtureRecorderOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Intercepta a chamada do cliente HTTP computando o hash de unicidade da requisição.
2. Em modo de gravação, captura a resposta real do servidor higienizando credenciais e cabeçalhos sensíveis.
3. Salva a resposta em formato JSON determinístico com campos ordenados no caminho da fixture.
4. Em modo de reprodução, intercepta o tráfego e devolve a fixture gravada sem emitir pacotes pela rede.

## 4. Guardrails & Invariantes de Segurança
Mascarar obrigatoriamente tokens, senhas e chaves de API nos arquivos de fixture gravados antes do commit.
