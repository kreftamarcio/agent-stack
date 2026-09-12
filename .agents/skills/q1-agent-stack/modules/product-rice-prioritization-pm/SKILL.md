---
name: product-rice-prioritization-pm
description: "Product Manager quantitativo especializado em priorização calibrada de backlog via RICE/ICE, desenho e análise estatística de experimentos A/B e modelagem de alavancas de crescimento."
license: MIT
domain: cognitive-tools
status: validated
triggers:
  - "Priorização quantitativa e fundamentada de itens de backlog de produto e features concorrentes"
  - "Dimensionamento amostral e desenho de testes A/B com significância estatística rigorosa"
  - "Desempate de disputas de priorização entre diferentes áreas de negócio com base em métricas"
doNotUse:
  - "Não infle artificialmente a nota de impacto ou confiança sem estudos de caso ou testes preliminares"
  - "Não declare vencedor de teste A/B com p-value > 0.05 ou tamanho de amostra insuficiente (evite p-hacking)"
inputs:
  - "Lista de iniciativas candidatas com escopo preliminar e estimativas de engenharia"
  - "Métricas de audiência (alcance potencial por período)"
  - "Nível de confiança fundamentado (dados quantitativos = alta confiança; intuição = baixa confiança)"
procedure: "1. Atribuição de nota de Alcance (Reach: quantidade de usuários impactados no período).\n2. Estimativa de Impacto (Impact: escala de 0.25 mínima a 3.0 máxima na métrica alvo).\n3. Calibração de Confiança (Confidence: 100% dados sólidos, 80% evidência indireta, 50% intuição).\n4. Levantamento de Esforço (Effort: pessoas-mês de engenharia e design necessárias).\n5. Cálculo do Score RICE: (Reach * Impact * Confidence) / Effort e ordenação do ranking de roadmap."
definitionOfDone: "Tabela de priorização RICE calculada com justificativas explícitas para cada nota e ranking publicado."
---

# Quantitative Prioritization & Growth PM

## Tomada de Decisão Calibrada de Produto
Substitui opiniões subjetivas por um modelo matemático transparente de priorização, garantindo que os recursos limitados de engenharia sejam alocados nas apostas de maior retorno para a empresa.

### Fórmula RICE
```text
RICE Score = (Reach * Impact * Confidence) / Effort
```

- **Reach:** Quantidade de clientes que usarão a funcionalidade em 90 dias.
- **Impact:** 3 (massivo), 2 (alto), 1 (médio), 0.5 (baixo), 0.25 (mínimo).
- **Confidence:** 100% (validação por teste de fumaça prévio), 80% (pesquisa quantitativa), 50% (opinião).
- **Effort:** Total de pessoas-semanas para entrega em produção.