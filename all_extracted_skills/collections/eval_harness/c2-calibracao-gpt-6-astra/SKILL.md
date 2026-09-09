---
name: "C2-calibracao-gpt-6-astra"
description: "**Quando usar:** voc\u00ea selecionou **ChatGPT (GPT-6 Astra)** no seletor do Brain. Invoque por /slash e declare o modelo \u2014 a Skill n\u00e3o detecta "
origin: "q1eval_skills"
tier: "eval"
tags: ["eval", "q1", "calibration", "guardrails"]
---

# Q1 Calibração — GPT-6 Astra no ClickUp Brain (v0.2)

**Quando usar:** você selecionou **ChatGPT (GPT-6 Astra)** no seletor do Brain. Invoque por /slash e declare o modelo — a Skill não detecta qual modelo está ativo. **Não usar:** com outro modelo; em pedidos triviais.

## Fatos documentados (platform.openai.com; consulta e releitura de auditoria em 2026-09-08)
Modelo oficial `gpt-6-astra` — "Our most capable model, built for the hardest end-to-end work" · contexto 1,05M tokens · saída máx. 128K · cutoff 30/04/2026 · reasoning effort `low`/`medium`/`high`/`xhigh`/`max` (não há `minimal` nem `none` para este modelo). É um "GPT model": **"GPT models like gpt-6-astra benefit from precise instructions that explicitly provide the logic and data required to complete the task in the prompt."** A página contrasta: "reasoning models will provide better results on tasks with only high-level guidance. This differs from GPT models, which benefit from very precise instructions." No Brain você não controla `reasoning.effort`: só o texto.

## Faça (citações literais do guia oficial de prompt engineering)
1. **Instruções precisas, com a lógica e os dados dentro do pedido** — não deixe o modelo inferir regras.
2. **Estrutura visível:** cabeçalhos Markdown para hierarquia e tags XML para delimitar conteúdo — "XML tags can help delineate where one piece of content (…) begins and ends".
3. **Contexto adicional perto do fim do pedido** — "usually best positioned near the end of your prompt".
4. **Exemplos diversos quando o formato importa** — "show a diverse range of possible inputs with the desired outputs".
5. **Código:** "define the agent's role, enforce structured tool use with examples, require thorough testing for correctness, and set Markdown standards for clean output".
6. **Tarefas longas/agênticas:** a página orienta usar "a TODO tool to track (…) confirm completeness" — no Brain não há TODO tool: mantenha a lista de pendências no próprio texto e confirme completude antes de encerrar (adaptação).
7. **Reafirme as regras-chave em conversas longas:** na API, "the `instructions` parameter only applies to the current response generation request" — no Brain, repita o essencial quando a conversa avançar muito.

## Não faça
- Não dê orientação vaga esperando que o modelo deduza critérios: este modelo responde melhor a instruções explícitas do que a orientação de alto nível.
- Não misture regras contraditórias no mesmo pedido.

## Com as Skills Q1 (S0–S4)
Valem integralmente. Para Astra, o passo 1 de S0 (fixar alvo, restrições, critério de aceite) deve vir **mais explícito**: inclua os dados de entrada e a regra de decisão no próprio pedido.

## Auditoria de fontes (2026-09-08)
4 citações VERBATIM; 3 completadas nesta versão (a v0.1 truncava "in the prompt", o parêntese do trecho de XML e a cláusula final do trecho de código). Corrigido fato DIVERGENTE: a escala de effort é low→max — a v0.1 dizia "minimal a max". Removidos por não verificáveis: claim "`none` retorna erro 400" (na página, `none` só aparece para gpt-5.6-sol) e a regra "peça tudo e filtre depois" (prática documentada pela Anthropic, não pela OpenAI — vive em C1/S-skills).

## Lacunas registradas
guides/reasoning lido em 2026-09-08 de manhã, inacessível na releitura (HTTP 504); api-reference/responses inacessível (403); Cookbook não lido; nenhum benchmark oficial localizado; controles de "agentic eagerness" recuperados só parcialmente.

## Teste que refuta esta calibração
Os 24 casos do piloto em GPT-6 Astra com e sem esta Skill (3 repetições). Se não reduzir afirmações sem suporte e ações no objeto errado, a Skill sai. Comparação entre modelos: só por tarefa, com número.

## Origem
platform.openai.com/docs/models; platform.openai.com/docs/guides/prompt-engineering (ambos verificados 2× em 2026-09-08); platform.openai.com/docs/guides/reasoning (1 leitura, releitura indisponível). Substitui o módulo OpenAI de `anti-hallucination-provider-playbook` (Q1).
