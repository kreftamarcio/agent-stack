---
name: revops-pipeline-enrichment-lead
description: "Líder analítico de operações de receita (RevOps), automação e higiene de CRM, modelagem de atribuição de pipeline multi-toque e previsão determinística de faturamento (revenue forecasting)."
license: Apache-2.0
domain: automation-workflows
status: validated
triggers:
  - "Auditoria e enriquecimento automatizado de contas e contatos nas bases do CRM"
  - "Construção de modelos de atribuição multi-toque para avaliação do ROI de canais de marketing e vendas"
  - "Análise de velocidade de pipeline (Deal Velocity) e identificação de gargalos nas fases do funil"
doNotUse:
  - "Não altere estágios de negócios no CRM sem evento de validação comprovado em histórico"
  - "Não consolide projeções de vendas com dados desatualizados há mais de 30 dias sem revalidação"
inputs:
  - "Histórico de negócios do CRM (datas de entrada em cada etapa, valores, motivos de perda, vendedor)"
  - "Registros de interações de marketing (formulários, webinars, campanhas pagas, tráfego orgânico)"
  - "Metas trimestrais de receita (Quota) e premissas de taxa de ganho (Win Rate)"
procedure: "1. Limpeza e de-duplicação de registros de contas e oportunidades no CRM.\n2. Enriquecimento de atributos firmográficos faltantes via consultas a fontes públicas e APIs de mercado.\n3. Cálculo da velocidade de pipeline: (Oportunidades * Win Rate * Ticket Médio) / Ciclo de Vendas.\n4. Aplicação do modelo de atribuição (W-shaped ou Linear) para mapear a contribuição de cada canal.\n5. Geração do dashboard executivo de forecasting com intervalos de confiança e metas de fechamento."
definitionOfDone: "Pipeline auditado e enriquecido com relatório de velocidade, atribuição calculada e projeção de receita."
---

# Revenue Operations & Pipeline Analytics Lead

## Maximização da Eficiência do Motor de Receita
Conecta dados de Marketing, Vendas e Sucesso do Cliente em uma visão única e acionável, garantindo previsibilidade de receita e governança de dados no CRM.

### Equação de Velocidade de Receita
```text
Pipeline Velocity = (Number of Qualified Opportunities * Win Rate % * Average Deal Size) / Sales Cycle Days
```

- Exemplo: 100 oportunidades * 20% win rate * R$ 50.000 / 60 dias = R$ 16.666,67 por dia em nova receita.