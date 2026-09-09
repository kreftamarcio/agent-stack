# Q1 Calibração — Gemini 3.8 Flash no ClickUp Brain (v0.1)

**Quando usar:** você selecionou **Gemini (3.8 Flash)** no seletor do Brain. Invoque por /slash e declare o modelo — a Skill não detecta qual modelo está ativo. **Não usar:** com outro modelo; em pedidos triviais.

## Fatos documentados (ai.google.dev, consulta 2026-09-08)
Modelo oficial `gemini-3.8-flash`, Stable — "Our most intelligent Flash model, engineered for long-horizon software engineering, autonomous agents, and complex enterprise workflows" · contexto 1.048.576 tokens · saída máx. 65.536 · cutoff mar/2026 (em alguns domínios o conhecimento vai só até jan/2025) · thinking `low` / `medium` (padrão) / `high`. No Brain você não controla o nível de thinking: só o texto.

## Faça (cada item vem do guia oficial de prompting)
1. **Pedidos diretos e bem estruturados** que definam tarefa e restrições — "Gemini 3 models… respond best to prompts that are direct, well-structured, and clearly define the task and any constraints".
2. **Sempre inclua exemplos** — "We recommend to always include few-shot examples in your prompts"; com **formatação idêntica** entre exemplos (tags, espaços, quebras), senão o formato da resposta deriva.
3. **Especifique o formato da saída** (tabela, lista, parágrafo) e as restrições: o que fazer e o que não fazer.
4. **Forneça o contexto** em vez de supor que o modelo sabe ("instead of assuming that the model has all of the required information").
5. **Um pedido por instrução** em tarefas complexas ("create one prompt per instruction") e **encadeie etapas**: a saída de uma vira entrada da próxima.
6. **Agentes:** instruções específicas sobre como raciocinar, planejar e executar; declare o compromisso custo × precisão.

## Não faça
- Não exija cadeia de pensamento explícita passo a passo: o thinking interno já cobre e a instrução custa tokens.
- Não empilhe muitas instruções num único pedido.
- Não varie a formatação entre exemplos.
- Antecipe a resposta de fallback de segurança ("I'm not able to help with that…") em temas sensíveis: reformule antes de insistir.

## Com as Skills Q1 (S0–S4)
Valem integralmente. Para Gemini, acrescente **1–2 exemplos da saída esperada** sempre que o formato importar (S0 passo 1) e mantenha a citação literal de S1 — o Google recomenda ferramentas/grounding para evitar respostas incorretas.

## Lacunas registradas
Números de benchmark não acessíveis (model card remete a página não lida); subseção "Gemini 3 Flash strategies" lida parcialmente; o help do ClickUp não confirma qual versão do Gemini o seletor entrega.

## Teste que refuta esta calibração
Os 24 casos do piloto em Gemini 3.8 Flash com e sem esta Skill (3 repetições). Se não reduzir deriva de formato e afirmações sem suporte, a Skill sai. Comparação entre modelos: só por tarefa, com número.

## Origem
ai.google.dev/gemini-api/docs/models; ai.google.dev/gemini-api/docs/prompting-strategies; ai.google.dev/gemini-api/docs/generate-content/latest-model; deepmind.google/models/model-cards/gemini-3-8-flash. Consulta 2026-09-08. Substitui o módulo Gemini de `anti-hallucination-provider-playbook` (Q1).
