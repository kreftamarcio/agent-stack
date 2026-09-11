# Módulo de Avaliação & Benchmark de Alucinação (TACOCLIP)

## 1. Visão Geral & Escopo
O módulo de Avaliação afere continuamente a qualidade, precisão e ausência de alucinações das decisões tomadas pelo TACOCLIP. Ele compara o comportamento do sistema contra conjuntos fixos particionados de teste sintético e casos reais com ground-truth.

## 2. Partições de Dados Canônicas
Em `evals/tacoclip/fixtures/`:
1. `dev_fixtures.json`: Conjunto de desenvolvimento iterativo para teste rápido de regressão funcional (positivos limpos e negativos óbvios).
2. `calib_fixtures.json`: Casos de calibração fina para ajuste de thresholds em homônimos complexos (ex.: marcas com nomes comuns, personalidades homônimas).
3. `held_out_fixtures.json`: Conjunto cego e protegido contra overfitting, utilizado apenas em auditorias de certificação final.

## 3. Métricas de Acurácia & Invariantes de Medição
O `EvaluationResultSchema` em `src/tacoclip/contracts.ts` formaliza os campos reais do contrato:
- `totalFixtures`: Total de casos avaliados na bateria.
- `correctDecisions`: Decisões corretas em relação ao gabarito rotulado.
- `falseAcceptCount`: Aceites indevidos (o erro mais grave do clipping).
- `reviewRate`: Proporção de itens encaminhados para revisão, no intervalo estrito `[0.0, 1.0]`.
- `passed` / `notes`: Veredito da bateria e observações.

Métricas derivadas (precisão, recall, F1, acurácia em homônimos) são calculadas a partir das fixtures rotuladas e reportadas nos relatórios de avaliação; elas NÃO fazem parte do schema vigente e sua inclusão exigiria versionamento do contrato.
- **Invariante:** Nenhuma métrica pode ser publicada sem medição real sobre o corpus. Denominador zero resulta em `N/A`, nunca em 100%.
