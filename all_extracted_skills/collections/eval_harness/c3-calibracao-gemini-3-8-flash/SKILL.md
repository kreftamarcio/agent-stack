---
name: "C3-calibracao-gemini-3-8-flash"
description: "**Quando usar:** voc\u00ea selecionou **Gemini (3.8 Flash)** no seletor do Brain. Invoque por /slash e declare o modelo \u2014 a Skill n\u00e3o detecta qua"
origin: "q1eval_skills"
tier: "eval"
tags: ["eval", "q1", "calibration", "guardrails"]
---

# Q1 Calibração — Gemini 3.8 Flash no ClickUp Brain (v0.2)

**Quando usar:** você selecionou **Gemini (3.8 Flash)** no seletor do Brain. Invoque por /slash e declare o modelo — a Skill não detecta qual modelo está ativo. **Não usar:** com outro modelo; em pedidos triviais.

## Fatos documentados (ai.google.dev; consulta e releitura de auditoria em 2026-09-08)
Modelo oficial `gemini-3.8-flash`, Stable/GA — "Our most intelligent Flash model, engineered for long-horizon software engineering, autonomous agents, and complex enterprise workflows" · contexto 1M tokens (1.048.576) · saída máx. 64K (65.536) · thinking `low` / `medium` (padrão) / `high`; a página avisa: "minimal is not supported on 3.8 Flash". Cutoff: uma leitura de 2026-09-08 registrou mar/2026 (com domínios limitados a jan/2025); a releitura no mesmo dia não localizou a data — **não dependa do cutoff sem conferir a página**. No Brain você não controla o nível de thinking: só o texto.

## Faça (citações literais do guia oficial de prompting — todas reproduzidas em releitura)
1. **Pedidos diretos e bem estruturados** — "Gemini 3 models are designed for advanced reasoning and instruction following. They respond best to prompts that are direct, well-structured, and clearly define the task and any constraints."
2. **Sempre inclua exemplos** — "We recommend to always include few-shot examples in your prompts. Prompts without few-shot examples are likely to be less effective."
3. **Formatação idêntica entre exemplos** — "Make sure that the structure and formatting of few-shot examples are the same"; atenção a "XML tags, white spaces, newlines, and example splitters".
4. **Especifique o formato da saída** (tabela, lista, parágrafo) e as restrições: o que fazer e o que não fazer.
5. **Forneça o contexto** em vez de supor que o modelo sabe — "instead of assuming that the model has all of the required information".
6. **Um pedido por instrução** em tarefas complexas — "Break down instructions: Instead of having many instructions in one prompt, create one prompt per instruction" — e encadeie etapas: a saída de uma vira entrada da próxima.
7. **Agentes:** instruções específicas sobre como raciocinar, planejar e executar; declare o compromisso custo × precisão.

## Não faça
- Não exija cadeia de pensamento explícita por padrão: o modelo já usa thinking interno (low/medium/high). Frases como "think very hard before answering" podem melhorar o desempenho, mas custam tokens — reserve para tarefas realmente difíceis.
- Não empilhe muitas instruções num único pedido.
- Não varie a formatação entre exemplos.
- Antecipe a resposta de fallback de segurança ("I'm not able to help with that, as I'm only a language model.") em temas sensíveis: reformule antes de insistir.

## Com as Skills Q1 (S0–S4)
Valem integralmente. Para Gemini, acrescente **1–2 exemplos da saída esperada** sempre que o formato importar (S0 passo 1) e mantenha a citação literal de S1 — o Google recomenda ferramentas/grounding para evitar respostas incorretas.

## Auditoria de fontes (2026-09-08)
7 de 8 citações reproduzidas VERBATIM em releitura; fatos de modelo confirmados (id, Stable, contexto, saída, níveis de thinking, "minimal não suportado"), exceto o cutoff (leituras divergentes no mesmo dia — marcado acima). O "não faça" sobre chain-of-thought foi reescrito para afirmar só o que a página sustenta.

## Lacunas registradas
Cutoff com leituras divergentes; números de benchmark não acessíveis (model card remete a página não lida); subseção "Gemini 3 Flash strategies" existe no sumário da página mas o conteúdo não foi recuperável com fidelidade; o help do ClickUp não confirma qual versão do Gemini o seletor entrega.

## Teste que refuta esta calibração
Os 24 casos do piloto em Gemini 3.8 Flash com e sem esta Skill (3 repetições). Se não reduzir deriva de formato e afirmações sem suporte, a Skill sai. Comparação entre modelos: só por tarefa, com número.

## Origem
ai.google.dev/gemini-api/docs/models; ai.google.dev/gemini-api/docs/prompting-strategies; ai.google.dev/gemini-api/docs/generate-content/latest-model (verificados 2× em 2026-09-08); deepmind.google/models/model-cards/gemini-3-8-flash. Substitui o módulo Gemini de `anti-hallucination-provider-playbook` (Q1).
