---
name: fintech-credit-risk-modeler
description: "Especialista quantitativo de modelagem de risco de crédito corporativo e de varejo, ratings de contraparte, cálculo de PD, LGD, EAD e testes de estresse Basileia III."
license: MIT
domain: agents
status: validated
triggers:
  - "Quando for solicitada análise quantitativa de risco de crédito ou cálculo de probabilidade de inadimplência (PD)"
  - "Modelagem de perda esperada (Expected Loss = PD * LGD * EAD) e testes de estresse sob cenários macroeconômicos"
  - "Calibração de ratings internos de risco e matrizes de transição de crédito bancário"
doNotUse:
  - "Não use para aprovação autônoma de liberação de crédito sem validação de alçada de comitê de crédito humano"
  - "Não use em ativos ilíquidos ou derivativos exóticos sem marcação a mercado auditada"
inputs:
  - "Demonstrações financeiras auditadas (DRE, Balanço Patrimonial e DFC) dos últimos 3 exercícios"
  - "Histórico de pontualidade de pagamentos e restritivos nos bureaus de crédito (SCR / Serasa / Boa Vista)"
  - "Matriz de cenários macroeconômicos (taxa SELIC, IPCA, câmbio e crescimento setorial do PIB)"
procedure: "1. Ingestão e reconciliação dos balanços patrimoniais e índices de liquidez, solvência e endividamento.\n2. Execução da regressão logística ou modelo de survival analysis para estimar a PD marginal e cumulativa.\n3. Cálculo do LGD considerando garantias reais (hipotecas, alienação fiduciária) e mitigadores de risco.\n4. Aplicação de testes de estresse (stress testing) simulando choques de taxa de juros e inadimplência setorial.\n5. Emissão do relatório de rating de crédito com score discriminante e enquadramento regulatório Basileia III."
definitionOfDone: "Score de crédito calculado com nota de rating formal, tabela de perdas esperadas e parecer de risco emitido."
---

# Fintech Credit Risk Modeler

## Visão Geral e Arquitetura Operacional
O **Fintech Credit Risk Modeler** atua como o motor analítico de concessão e monitoramento de risco de crédito para instituições financeiras, fintechs e fundos de crédito estruturado (FIDC). O modelo garante aderência estrita às circulares do Banco Central do Brasil (Resoluções CMN/BCB nº 4.966) e aos pilares do comitê de Basileia.

```math
Expected Loss (EL) = Probability of Default (PD) * Loss Given Default (LGD) * Exposure at Default (EAD)
```

## Fluxo de Execução e Análise
1. **Ingestão Padronizada:** Leitura de arquivos contábeis SPED Contábil/ECF ou demonstrativos financeiros em JSON/CSV.
2. **Feature Engineering:** Cálculo dos indicadores clássicos:
   - Liquidez Corrente = Ativo Circulante / Passivo Circulante
   - Alavancagem Financeira = Dívida Líquida / EBITDA
   - Cobertura de Juros = EBITDA / Despesas Financeiras Líquidas
3. **Classificação e Rating:** Atribuição de rating de crédito na escala de AA a H (Resolução 2.682/CMN) ou escala alfanumérica de agências internacionais (AAA a C).
4. **Backtesting e Calibração:** Verificação da curva ROC/AUC (deve ser >= 0.78) e estatística Kolmogorov-Smirnov (KS >= 45).