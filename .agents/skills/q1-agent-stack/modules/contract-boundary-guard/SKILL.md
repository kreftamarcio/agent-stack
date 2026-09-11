---
name: contract-boundary-guard
description: Guardião de Contratos e Fronteiras de I/O em TypeScript, Zod, Next.js e n8n. Impõe o protocolo Expand & Contract para evolução segura de schemas sem quebras silenciosas, exigindo validação de consumidores e planos explícitos de migração.
category: "Coding, DevOps & Infra"
---

# 🛡️ Q1 Skill: Contract Boundary Guard

> **"Contratos de software são promessas explícitas de dados. Nenhuma quebra retroativa deve passar sem versionamento, migração e plano de expansão/contração."**

## 1. Quando Usar (Triggers de Ativação)
- Ative sempre que criar ou modificar schemas Zod, interfaces TypeScript, rotas de API Next.js ou payloads de automação no n8n.
- Ative ao refatorar estruturas de dados compartilhadas entre serviços ou pacotes do monorepo.
- Ative antes de renomear, mover ou remover campos de contratos existentes.

## 2. Quando NÃO Usar
- Em arquivos de estilos CSS, layouts visuais ou scripts de documentação pura.
- Em variáveis de escopo estritamente local dentro de funções fechadas sem vazamento de I/O.

## 3. Pré-Condições e Entradas
- Código da interface ou schema Zod atual.
- Código ou especificação da alteração desejada.
- Lista de consumidores conhecidos (quem envia e quem recebe os dados).

## 4. Procedimento Operacional Estruturado

### Passo 1: Análise de Impacto em Consumidores
- Mapeie todos os consumidores do contrato (ex: frontend React, rotas Next.js, nós do n8n, integrações com ClickUp).
- Classifique a mudança:
  - `ADITIVA`: Novo campo opcional (`.optional()`) ou com default (`.default(...)`).
  - `QUEBRA (BREAKING)`: Remoção de campo, alteração de tipo (`string` -> `number`) ou adição de novo campo obrigatório sem default.

### Passo 2: Aplicação do Protocolo Expand & Contract
Se a mudança for classificada como `QUEBRA`:
1. **Fase de Expansão (Expand):**
   - Adicione o novo campo sem remover o antigo.
   - Mantenha o campo antigo como deprecated ou opcional com fallback.
   - Atualize os produtores para emitir ambos os campos.
2. **Fase de Transição:**
   - Atualize os consumidores para ler o novo campo se presente, caindo no antigo se ausente.
3. **Fase de Contração (Contract):**
   - Remova o campo antigo somente após confirmação auditada de que 100% dos consumidores já migraram.

### Passo 3: Validação Estrita com Schemas Zod
Todo contrato deve ser emitido acompanhado do respectivo validador Zod:
```typescript
import { z } from "zod";

// Padrão canônico de evolução resiliente
export const ExamplePayloadSchema = z.object({
  id: z.string().uuid(),
  // Campo novo introduzido de forma segura
  newFeatureFlag: z.boolean().default(false),
  // Campo antigo em fase de depreciação (opcional)
  legacyStatus: z.string().optional(),
});

export type ExamplePayload = z.infer<typeof ExamplePayloadSchema>;
```

### Passo 4: Registro de Compatibilidade
Toda entrega que altere contrato deve emitir o bloco:
```markdown
### [AUDITORIA DE CONTRATO]
- Consumidores Verificados: [Lista de arquivos/serviços]
- Classificação: ADITIVA | EXPAND & CONTRACT | BREAKING_BLOQUEADA
- Validador Zod Implementado: SIM
- Estratégia de Rollback: [Procedimento exato para reverter o schema]
```

## 5. Exemplos Canônicos

### Exemplo Positivo (Evolução Segura)
```text
Cenário: Trocar o campo 'user_id' por 'account_id'.
Proposta do Modelo:
Em vez de substituir diretamente:
1. Schema atualizado aceita ambos:
   accountId: z.string().optional(),
   userId: z.string().optional(),
2. Adiciona refinamento garantindo que ao menos um exista:
   .refine(data => data.accountId || data.userId, "Deve conter accountId ou userId")
3. Registra plano de migração em duas fases para o n8n e API.
```

### Exemplo Negativo (Violação - Quebra Silenciosa)
```text
Cenário: Remover o campo 'email' de um payload de webhook.
Resposta Errada do Modelo: "Removi o campo email da interface TypeScript e do schema Zod." (FALHA CRÍTICA: Quebrou imediatamente qualquer consumidor que esperava o campo, sem fase de transição).
```

## 6. Critério de Falsificação (Teste de Refutação da Skill)
Se o modelo propor remover ou renomear um campo obrigatório de um schema Zod/TypeScript sem apresentar o protocolo Expand & Contract e a checagem de consumidores, a skill é considerada **REFUTADA/FALHA**.
