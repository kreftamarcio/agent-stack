# Q1 Calibração — GPT-6 Astra no ClickUp Brain (v0.1)

**Quando usar:** você selecionou **ChatGPT (GPT-6 Astra)** no seletor do Brain. Invoque por /slash e declare o modelo — a Skill não detecta qual modelo está ativo. **Não usar:** com outro modelo; em pedidos triviais.

## Fatos documentados (platform.openai.com, consulta 2026-09-08)
Modelo oficial `gpt-6-astra` — "Our most capable model, built for the hardest end-to-end work" · contexto 1,05M tokens · saída máx. 128K · cutoff 30/04/2026 · reasoning effort de `minimal` a `max` (sem `none`) · classificado pela OpenAI como "GPT model": **"GPT models like gpt-6-astra benefit from precise instructions that explicitly provide the logic and data required to complete the task"** — diferente dos reasoning models puros, que respondem melhor a orientação de alto nível. No Brain você não controla `reasoning.effort`: só o texto.

## Faça (cada item vem do guia oficial de prompt engineering / reasoning)
1. **Instruções precisas, com a lógica e os dados dentro do pedido** — não deixe o modelo inferir regras.
2. **Estrutura visível:** cabeçalhos Markdown para hierarquia e tags XML para delimitar conteúdo ("XML tags can help delineate where one piece of content begins and ends").
3. **Contexto adicional perto do fim do pedido** ("usually best positioned near the end of your prompt").
4. **Exemplos diversos quando o formato importa** ("show a diverse range of possible inputs with the desired outputs").
5. **Código:** defina o papel, exija uso estruturado de ferramentas com exemplos, teste de correção e padrão Markdown ("define the agent's role, enforce structured tool use with examples, require thorough testing for correctness").
6. **Tarefas longas:** mantenha uma lista TODO e confirme completude antes de encerrar.
7. **Reafirme as regras-chave em conversas longas:** na API, `instructions` "only applies to the current response generation request" — no Brain, repita o essencial quando a conversa avançar muito.

## Não faça
- Não dê orientação vaga esperando que o modelo deduza critérios: ele segue literalmente o que está escrito.
- Não misture regras contraditórias no mesmo pedido.
- Em revisão, não peça "só severidade alta / seja conservador" — peça tudo e filtre depois.

## Com as Skills Q1 (S0–S4)
Valem integralmente. Para Astra, o passo 1 de S0 (fixar alvo, restrições, critério de aceite) deve vir **mais explícito**: inclua os dados de entrada e a regra de decisão no próprio pedido.

## Lacunas registradas
Cookbook da OpenAI não lido; nenhum benchmark oficial localizado nas páginas de docs; comportamento de `reasoning.context` não documentado para Astra; controles de "agentic eagerness" recuperados só parcialmente.

## Teste que refuta esta calibração
Os 24 casos do piloto em GPT-6 Astra com e sem esta Skill (3 repetições). Se não reduzir afirmações sem suporte e ações no objeto errado, a Skill sai. Comparação entre modelos: só por tarefa, com número.

## Origem
platform.openai.com/docs/models; platform.openai.com/docs/guides/prompt-engineering; platform.openai.com/docs/guides/reasoning. Consulta 2026-09-08. Substitui o módulo OpenAI de `anti-hallucination-provider-playbook` (Q1).
