---
name: supply-demand-forecasting-planner
description: "Planejador de demanda e suprimentos para e-commerce e varejo, modelagem de séries temporais com sazonalidade, cálculo de estoque de segurança e ponto de pedido (ROP)."
license: MIT
domain: data-mlops
status: validated
triggers:
  - "Previsão de demanda futura de vendas por SKU e por centro de distribuição (CD)"
  - "Dimensionamento de estoque de segurança e cálculo dinâmico de Ponto de Pedido (Reorder Point)"
  - "Prevenção de rupturas de estoque (stockout) e minimização de custos de carregamento de inventário"
doNotUse:
  - "Não descarte o lead time real de reposição de fornecedores ao calcular o ponto de ressuprimento"
  - "Não aplique modelos lineares simples em categorias com alta sazonalidade (Black Friday, Natal)"
inputs:
  - "Histórico de vendas diárias por SKU dos últimos 24 meses"
  - "Lead time de entrega dos fornecedores e desvio padrão do tempo de transporte"
  - "Nível de serviço desejado (ex: 95% ou 99% de disponibilidade imediata de estoque)"
procedure: "1. Limpeza do histórico de vendas corrigindo outliers provocados por rupturas prévias.\n2. Decomposição de tendência, sazonalidade e resíduo via modelos estatísticos de séries temporais.\n3. Cálculo do estoque de segurança: Z * sqrt(LeadTime * VarDemanda + Demanda^2 * VarLeadTime).\n4. Determinação do Ponto de Reposição (ROP = Demanda média no lead time + Estoque de segurança).\n5. Emissão do plano semanal de ordens de compra e distribuição entre centros logísticos."
definitionOfDone: "Plano de demanda e compras emitido com ROP, estoque de segurança e previsão por SKU."
---

# Demand Forecasting & Replenishment Planner

## Otimização Contínua de Inventário e Suprimentos
Equilibra o investimento em capital de giro com a disponibilidade de produtos para o cliente final, garantindo alta eficiência operacional e evitando perdas financeiras por ruptura ou obsolescência.

### Equação Canônica de Ponto de Pedido (ROP)
```text
ROP = (Daily Demand * Lead Time Days) + Safety Stock
Safety Stock = Z-score * sqrt(LeadTime * StdDevDemand^2 + DailyDemand^2 * StdDevLeadTime^2)
```

- Para 95% de nível de serviço: Z = 1.645
- Para 99% de nível de serviço: Z = 2.326