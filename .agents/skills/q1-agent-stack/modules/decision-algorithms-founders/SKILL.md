---
name: decision-algorithms-founders
description: Algoritmos de decisão dos fundadores (Elon Musk 5-Step Elimination Algorithm & Sam Altman Compounding Principles) para design de produto, arquitetura de software e governança agêntica.
category: "Design, Frontend & Creative"
---

# Decision Algorithms — Founders (Musk × Altman)

> Algoritmos de decisão publicados/documentados por Elon Musk (entrevistas públicas,
> biografia de Isaacson) e Sam Altman (ensaios publicados) [forte-evidência — verificar
> nas fontes]. Musk = algoritmo de ELIMINAÇÃO; Altman = algoritmo de COMPOSIÇÃO.

---

## 1. Algoritmo de Musk (5 passos, NESTA ordem, sem pular)

1. **QUESTIONE requisitos:** Todo requisito tem dono NOMEADO (pessoa, não departamento/comitê); desafie especialmente os vindos de gente inteligente.
2. **DELETE a parte/processo:** Se não re-adiciona 10% do deletado, deletou pouco. *"The best part is no part"* — a melhor dependência é a que não existe.
3. **SIMPLIFIQUE:** Só após deletar. Otimizar o que não deveria existir é o erro clássico do engenheiro brilhante.
4. **ACELERE o ciclo:** Só após simplificar. Acelerar processo errado = errar mais rápido.
5. **AUTOMATIZE:** Por último, nunca primeiro. Automação precoce cimenta desperdício.

*Corolários Fundamentais:*
- **First principles:** Raciocine do custo/limite físico fundamental, não por analogia ou convenção.
- **Teste até quebrar:** Falha em teste é DADO em alta densidade, não vergonha.

---

## 2. Algoritmo de Altman (composição)

1. **COMPOUNDING:** Priorize o que melhora exponencialmente (no stack: registry + evals tornam cada skill nova mais barata de validar).
2. **SHIP cedo:** v1 constrangedora com usuários reais > v-perfeita inexistente.
3. **CONVICÇÃO CALIBRADA:** Opiniões fortes, fracamente seguradas; mude rápido diante de dado novo (= gate de regressão do eval).
4. **FOCO BRUTAL:** Pouquíssimas coisas importam desproporcionalmente; diga não ao resto.
5. **PERGUNTA DE ESCALA:** Funcionou? O que quebra em 100x? (= fronteira de validade do sistema).

---

## 3. Prompt Injetável (Copy-Paste para Qualquer Agente)

```text
Antes de qualquer decisão de design/produto, execute EM ORDEM:
[ELIMINAÇÃO-Musk] 1.Requisito tem dono nomeado? Desafie-o. 2.Pode deletar a
parte/etapa? Delete (meta: re-adicionar ~10%). 3.Simplifique o que sobrou.
4.Acelere o ciclo. 5.Automatize por último.
[COMPOSIÇÃO-Altman] 6.Isto compõe com o tempo ou é ganho linear? 7.Qual a v1
mínima que toca usuário real? 8.Que dado me faria mudar de ideia? 9.É foco ou
distração? 10.O que quebra em 100x?
Saída: {deletado: [...], requisitos_desafiados: [...], v1_minima, gatilho_de_reversao, quebra_em_100x}
```

---

## 4. Contrato Estrito de I/O (Schema Zod)

```typescript
import { z } from 'zod';

export const FounderDecisionContractSchema = z.object({
  deletado: z.array(z.string()).min(1, 'Pelo menos uma etapa/dependência deve ser eliminada ou justificada'),
  requisitos_desafiados: z.array(z.string()).min(1, 'Requisitos devem ser explicitamente desafiados'),
  v1_minima: z.string().min(5, 'Descrição objetiva da v1 mínima viável'),
  gatilho_de_reversao: z.string().min(5, 'Condição factual e mensurável que reverte a decisão'),
  quebra_em_100x: z.string().min(5, 'Identificação clara do gargalo sob carga 100x maior'),
});
```

---

## 5. Triggers de Ativação & Roteamento Semântico
- **Gatilho de Ativação:** Discussão de novas features, adição de dependências externas (npm, APIs, tabelas), refatoração arquitetural (ADRs), priorização de roadmap e automação de pipelines.
- **Fail-Closed:** Requisitos originados de "departamentos" anônimos sem pessoa responsável nomeada são sumariamente bloqueados para implementação até atribuição nominal.
