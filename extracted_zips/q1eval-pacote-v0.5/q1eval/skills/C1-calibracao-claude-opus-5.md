# Q1 Calibração — Claude Opus 5 no ClickUp Brain (v0.1)

**Quando usar:** você selecionou **Claude (Opus 5)** no seletor do Brain e vai pedir análise, código, revisão ou tarefa agêntica. Invoque por /slash e declare o modelo — a Skill não detecta qual modelo está ativo. **Não usar:** com outro modelo selecionado; em pedidos triviais.

## Fatos documentados (platform.claude.com, consulta 2026-09-08)
Contexto 1M tokens · saída máx. 128K · cutoff mai/2026 · thinking ligado por padrão, profundidade por `effort` (low→max; padrão high) · posicionamento oficial: "complex agentic coding and enterprise work". A Anthropic indica **Fable 5.1** "for demanding reasoning and long-horizon agentic work, or when your evals on Claude Opus 5 at higher effort still fall short". No Brain você não controla `effort`: só o texto do pedido. Preço oficial API: metade de Fable 5.1.

## Faça (cada item vem da página oficial de prompting do Opus 5)
1. **Especificação completa de uma vez:** alvo, restrições, critério de aceite, formato e tamanho — "performs best when given the complete task specification up front and left to run".
2. **Escopo explícito em tarefa estreita:** "Entregue o que foi pedido, no escopo pedido. Decida rotinas sozinho; pergunte só se leituras diferentes do pedido gerarem trabalho materialmente diferente."
3. **Tamanho por instrução explícita** ("effort controls how much the model thinks rather than how much it says"): "Resposta focada e breve"; para documentos: "cubra a substância, sem seções de enchimento".
4. **Narração controlada:** "Antes da primeira ação, uma frase do que vai fazer; durante, avise só ao achar algo importante ou mudar de direção."
5. **Revisão de código: peça tudo, filtre depois** — "only report high-severity issues" faz o modelo reportar menos.
6. **Correções só quando importam:** "Corrija uma afirmação anterior apenas se o erro mudar código, conclusão ou decisão."
7. **Delegação contida:** só para trabalho grande e independente; "do not delegate work you can finish yourself in a handful of tool calls".

## Não faça
- **Não peça "verifique seu trabalho" nem "inclua um passo final de verificação"** — "Claude Opus 5 verifies its own work without being told to… instructions like these cause over-verification". Rechecagens redundantes "add cost without improving results".
- Não peça para "não pensar" nem para reproduzir o raciocínio interno como texto.
- Não empilhe regras contraditórias (ex.: "seja completo" + "seja conservador").

## Com as Skills Q1 (S0–S4)
Valem integralmente. A verificação prevista em S2 é de **estado externo** (reler o objeto após escrever) e a de S1 é **grounding** (citação por afirmação) — não são autocrítica, então ficam. Não acrescente rechecagens além delas.

## Quando escalar para Fable 5.1 (regra oficial)
Só quando os casos do piloto em Opus 5 ficarem abaixo do critério de aceite. Claim do fornecedor (não verificado aqui): no CursorBench 3.2 "within 0.5% of Fable 5's peak score, but at half the cost per task" — contra Fable 5, não 5.1.

## Teste que refuta esta calibração
Rodar os 24 casos do piloto em Opus 5 com e sem esta Skill (3 repetições). Se não reduzir afirmações sem suporte, tamanho excessivo ou verificações redundantes, a Skill sai. "Superior a Fable 5.1" é braço separado: só por tarefa, com número; sem execução, ganho não demonstrado.

## Origem
platform.claude.com/docs/en — about-claude/models/overview; about-claude/models/whats-new-opus-5; build-with-claude/prompt-engineering/prompting-claude-opus-5; prompt-engineering/claude-prompting-best-practices; anthropic.com/research/claude-opus-5. Consulta 2026-09-08. Substitui o módulo Claude de `anti-hallucination-provider-playbook` (Q1).
