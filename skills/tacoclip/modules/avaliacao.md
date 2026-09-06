# Módulo de Avaliação & Benchmark de Alucinação (TACOCLIP)

## 1. Visão Geral & Escopo
O módulo de Avaliação afere continuamente a qualidade, precisão e ausência de alucinações das decisões tomadas pelo TACOCLIP. Ele compara o comportamento do sistema contra conjuntos fixos particionados de teste sintético e casos reais com ground-truth.

## 2. Partições de Dados Canônicas
Em `evals/tacoclip/fixtures/`:
1. `dev_fixtures.json`: Conjunto de desenvolvimento iterativo para teste rápido de regressão funcional (positivos limpos e negativos óbvios).
2. `calib_fixtures.json`: Casos de calibração fina para ajuste de thresholds em homônimos complexos (ex.: marcas com nomes comuns, personalidades homônimas).
3. `held_out_fixtures.json`: Conjunto cego e protegido contra overfitting, utilizado apenas em auditorias de certificação final.

## 3. Métricas de Acurácia & Invariantes de Medição
O `EvaluationResultSchema` em `src/tacoclip/contracts.ts` formaliza:
- `precision`: Proporção de itens aceitos que eram verdadeiramente relevantes.
- `recall`: Proporção de matérias relevantes que foram capturadas sem omissão.
- `f1`: Média harmônica balanceada entre precisão e revocação.
- `homonym_accuracy`: Taxa de acerto específico em casos de desambiguação de nomes homônimos.
- **Invariante:** Todas as métricas devem estar no intervalo estrito `[0.0, 1.0]`. Nenhuma métrica sintética não medida pode ser publicada com valores artificiais.
