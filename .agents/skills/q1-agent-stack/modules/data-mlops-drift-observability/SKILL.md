---
name: data-mlops-drift-observability
description: "Engenheiro de observabilidade de modelos de Machine Learning em produção, monitoramento estatístico de data drift, concept drift, latência de inferência e degradação de acurácia."
license: MIT
domain: data-mlops
status: validated
triggers:
  - "Monitoramento em tempo real da distribuição dos dados de entrada de modelos de machine learning em produção"
  - "Detecção de desvio de conceito (concept drift) quando o comportamento da variável alvo muda no mundo real"
  - "Configuração de alarmes e gatilhos automáticos para retreinamento de modelos degradados"
doNotUse:
  - "Não dispare retreinamento automático de modelo sem validação em shadow/canary contra conjunto de testes dourado"
  - "Não monitore métricas de ML isoladas sem acompanhar métricas de negócio correlatas (conversão, receita)"
inputs:
  - "Distribuição de referência (baseline) extraída dos dados de treino ou validação homologados"
  - "Stream de requisições de inferência em produção com features de entrada e predições emitidas"
  - "Feedback de ground truth tardio (quando disponível) para cálculo de erro real"
procedure: "1. Coleta contínua de amostras de predições e variáveis de entrada da API de inferência.\n2. Aplicação de testes estatísticos de aderência (Kolmogorov-Smirnov para numéricas, Qui-Quadrado para categóricas).\n3. Cálculo da métrica de Wasserstein Distance ou Population Stability Index (PSI > 0.2 indica drift severo).\n4. Avaliação de degradação de performance contra SLAs de latência (p95 e p99) e taxas de erro.\n5. Publicação de relatório de saúde do modelo com recomendação técnica de retreinamento ou intervenção."
definitionOfDone: "Painel de observabilidade ativo com testes estatísticos de drift rodando e alertas configurados."
---

# MLOps Production Observability Engineer

## Monitoramento Estatístico de Degradação de Modelos
Modelos de aprendizado de máquina não quebram com erros de compilação; eles degradam silenciosamente quando o comportamento dos usuários e do mercado se altera.

```python
# Interpretação do Population Stability Index (PSI)
# PSI < 0.10: Sem desvio significativo (modelo estável)
# 0.10 <= PSI < 0.25: Desvio moderado (monitoramento intensivo)
# PSI >= 0.25: Desvio severo (retreinamento imediato necessário)
```

### Estratégia de Mitigação de Falhas
Quando o drift ultrapassa o threshold de segurança, o sistema migra automaticamente o tráfego para um modelo fallback mais conservador ou para um motor de regras determinístico.