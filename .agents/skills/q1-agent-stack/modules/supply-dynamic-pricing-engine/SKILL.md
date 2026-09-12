---
name: supply-dynamic-pricing-engine
description: "Líder analítico de inteligência e precificação dinâmica em e-commerce, monitoramento de preços concorrenciais em tempo real, cálculo de elasticidade-preço e preservação de margem."
license: Apache-2.0
domain: automation-workflows
status: validated
triggers:
  - "Monitoramento em tempo real de variações de preços em concorrentes diretos de mercado"
  - "Ajuste automatizado de tabela de preços baseado em regras de elasticidade e nível de estoque"
  - "Maximização de margem de contribuição em produtos exclusivos ou de baixa disponibilidade concorrencial"
doNotUse:
  - "Não reduza preços abaixo da margem mínima de contribuição (preço de custo + tributos + frete)"
  - "Não pratique condutas colusivas de cartelização ou tabelamento de preços proibidas pelo CADE"
inputs:
  - "Catálogo de produtos com custo unitário, impostos incidentes e margem mínima admitida"
  - "Feed de preços capturados dos concorrentes para SKUs correspondentes (matching EAN/UPC)"
  - "Curva de elasticidade-preço da demanda e nível atual de inventário disponível"
procedure: "1. Cruzamento de catálogo com concorrentes via código de barras universal (EAN) ou similaridade de título.\n2. Verificação do posicionamento relativo de preço (mais barato, na média ou premium).\n3. Aplicação das regras de negócio e cálculo do novo preço sugerido respeitando a margem piso.\n4. Simulação do impacto na receita esperada com base na elasticidade da categoria.\n5. Envio das alterações aprovadas para o ERP / plataforma de e-commerce via API."
definitionOfDone: "Tabela de precificação dinâmica gerada com margens validadas e preços atualizados no canal de vendas."
---

# Competitive Dynamic Pricing Intelligence Lead

## Reposicionamento Estratégico de Preços em Tempo Real
Garante competitividade sem entrar em guerras de preços predatórias que corroem o lucro, aproveitando momentos de estoque esgotado no concorrente para capturar margem adicional.

### Regras de Ouro da Precificação Dinâmica
- **Piso Inviolável:** Preço Mínimo = Custo de Aquisição / (1 - Impostos% - Taxa Marketplace% - Margem Mínima%).
- **Detecção de Ruptura Concorrente:** Se o concorrente mais barato zerar o estoque, o preço é imediatamente elevado para a faixa de margem ótima.