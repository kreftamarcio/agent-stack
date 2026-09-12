---
name: quality-test-fixture-immutable-seeder
description: "Construção de dados de teste imutáveis com validação tipada e limpeza automática de fixtures em disco."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-test-fixture-immutable-seeder/SKILL.md
license: MIT
---

# Quality Test Fixture Immutable Seeder

Instancia objetos e estados de teste complexos utilizando fábricas orientadas a tipos Zod, impedindo efeitos colaterais por mutação compartilhada entre diferentes testes da suíte.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes de banco de dados, fluxos de persistência e cenários de testes integrados com dados ricos.
- **Quando Recusar:** Testes unitários simples que requerem apenas primitivos básicos escalares.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityTestFixtureImmutableSeederInputSchema = z.object({
  fixtureFactoryName: z.string(),
  overrideAttributes: z.record(z.unknown()).default({}),
  deepFreeze: z.boolean().default(true)
}).strict();

export const QualityTestFixtureImmutableSeederOutputSchema = z.object({
  seededFixture: z.unknown(),
  isFrozenImmutable: z.boolean(),
  fixtureChecksum: z.string()
}).strict();

export type TQualityTestFixtureImmutableSeederInput = z.infer<typeof QualityTestFixtureImmutableSeederInputSchema>;
export type TQualityTestFixtureImmutableSeederOutput = z.infer<typeof QualityTestFixtureImmutableSeederOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Aplica o modelo base com valores padrão válidos para todos os campos obrigatórios.
2. Mescla com segurança os atributos específicos solicitados para o cenário de teste atual.
3. Valida a estrutura completa contra o schema Zod estrito da entidade.
4. Congela recursivamente o objeto retornado (Object.freeze) para impedir mutações acidentais.

## 4. Guardrails & Invariantes de Segurança
Nunca reutilizar o mesmo objeto em memória entre testes distintos sem clonagem profunda.
