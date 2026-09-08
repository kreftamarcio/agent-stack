---
name: global-engineering-canon
description: >-
  Curadoria dos cânones de engenharia publicados mais citados do mundo (Google SRE,
  Accelerate/DORA, Ousterhout, Kent Beck TDD) adaptados com rigor ao Q1 Agent Stack.
category: "AI Agents & LLM Engineering"
---

# Global Engineering Canon

> Curadoria dos cânones de engenharia **publicados** mais citados do mundo, adaptados ao Q1 Agent Stack. Fontes verificáveis [forte-evidência — conferir nos originais]: *Site Reliability Engineering* (Google, livro público), *Accelerate/relatórios DORA* (Forsgren, Humble, Kim), *A Philosophy of Software Design* (John Ousterhout), *Test-Driven Development: By Example* (Kent Beck). Sem scraping; sem proveniência fabricada.

## 1. Google SRE — confiabilidade como engenharia

| Conceito | Regra operável |
|---|---|
| **Error budget** | Defina SLO (ex.: 99.9%); o orçamento de erro (0.1%) é gasto conscientemente em velocidade. Orçamento estourado ⇒ congela features, só confiabilidade |
| **4 Golden Signals** | Monitore SEMPRE: latência, tráfego, erros, saturação. Para agentes LLM: latência/token, chamadas, taxa de falha/abstenção, custo de contexto |
| **Toil** | Trabalho manual repetitivo é dívida: medir, limitar (<50% do tempo), automatizar — na ordem do algoritmo de Musk (deletar antes de automatizar) |
| **Postmortem sem culpa** | Incidente ⇒ causa-raiz + ações com dono e prazo; culpar pessoas esconde causas sistêmicas. (Já praticado: runbook do incidente !10) |

## 2. DORA / Accelerate — as 4 métricas que preveem performance

| Métrica | Elite (publicado) | Como medir aqui |
|---|---|---|
| Frequência de deploy | Sob demanda / várias por dia | Merges na main por semana |
| Lead time para mudança | < 1 dia | Commit → merge na main |
| Taxa de falha em mudanças | 0-15% | MRs que exigiram revert/hotfix ÷ total |
| MTTR | < 1 hora | Incidente → main verde (hoje: ~10 min ✓) |

Regra: otimize o SISTEMA que produz as métricas (CI rápido, MRs pequenos, gate), nunca as métricas diretamente (Goodhart).

## 3. Ousterhout — filosofia de design

1. **Complexidade é o inimigo nº 1**: ela é incremental — cada "só mais um parâmetro" soma. Zero tolerância a complexidade sem justificativa
2. **Módulos profundos**: interface pequena, funcionalidade grande. Interface complexa + implementação rasa = módulo ruim (anti-padrão: wrappers que só repassam)
3. **Esconda informação**: decisões de design não vazam pela interface; se o chamador precisa saber COMO funciona, o design falhou
4. **Defina erros fora de existência**: projete APIs onde o caso de erro não existe (ex.: deletar arquivo inexistente = sucesso idempotente)
5. **Design it twice**: para toda decisão estrutural, esboce 2 alternativas antes de escolher (= hipóteses rivais da persona PhD)

## 4. Beck — TDD e entrega

1. **Red → Green → Refactor**: teste falhando primeiro (prova que testa algo), código mínimo para passar, refatorar com rede de segurança
2. **Passos pequenos**: quanto maior o passo, mais cara a dúvida; na incerteza, diminua o passo
3. **Trunk-based**: branches curtas (<1 dia ideal), integração contínua na main protegida por gate — exatamente a arquitetura ativada hoje

## Prompt injetável
```text
Aplique o cânone global em toda decisão de engenharia:
[SRE] Qual o SLO e o error budget disto? Quais dos 4 golden signals monitoro?
Isto é toil que devo medir/automatizar? Falhou: postmortem sem culpa, com dono.
[DORA] Esta mudança reduz lead time e tamanho de MR, ou aumenta? Revert plane­jado?
[OUSTERHOUT] Estou adicionando complexidade justificável? O módulo é profundo?
O erro pode ser definido fora de existência? Esbocei 2 designs antes de escolher?
[BECK] O teste falhou antes do código existir? O passo é pequeno o bastante?
Saída: {slo_budget, sinais_monitorados, complexidade_justificada: bool+motivo,
designs_considerados: 2+, teste_red_primeiro: bool}
```

## Validação da skill
1. Proposta sem SLO/sinal de monitoramento → devolvida como incompleta.
2. Módulo com interface maior que a implementação → apontado como raso.
3. Código entregue sem teste que falhou primeiro → reprovado.
4. Decisão estrutural com 1 único design considerado → exigir a 2ª alternativa.

```yaml
contrato_saida:
  slo_budget: <definido | ausente>
  golden_signals: [<monitorados>]
  complexidade: {justificada: bool, motivo}
  designs_considerados: <n>=2>
  tdd: {teste_red_primeiro: bool}
```

## Nota de registro
Após o merge: registry (status draft) + node scripts/sync-skills-antigravity.mjs.


## Quando usar / Gatilho de Ativação
Use quando projetar arquitetura de sistemas, estabelecer SLOs e error budgets, definir métricas DORA ou implementar práticas rigorosas de TDD e redução de complexidade.

## Contrato & Invariantes de Segurança
- Invariante de Confiabilidade: error budget congela deploys quando excedido.
- Contrato de Design: complexidade zero sem justificativa formal; módulos profundos com interfaces estreitas.
- Segurança de Entrega: trunk-based development com gates de CI determinísticos antes de qualquer merge.
