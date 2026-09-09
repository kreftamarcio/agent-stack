---
name: "C1-calibracao-claude-opus-5"
description: "**Quando usar:** voc\u00ea selecionou **Claude (Opus 5)** no seletor do Brain e vai pedir an\u00e1lise, c\u00f3digo, revis\u00e3o ou tarefa ag\u00eantica. Invoque po"
origin: "q1eval_skills"
tier: "eval"
tags: ["eval", "q1", "calibration", "guardrails"]
---

# Q1 Calibração — Claude Opus 5 no ClickUp Brain (v0.2)

**Quando usar:** você selecionou **Claude (Opus 5)** no seletor do Brain e vai pedir análise, código, revisão ou tarefa agêntica. Invoque por /slash e declare o modelo — a Skill não detecta qual modelo está ativo. **Não usar:** com outro modelo selecionado; em pedidos triviais.

## Fatos documentados (platform.claude.com; consulta e releitura de auditoria em 2026-09-08)
Contexto 1M tokens · saída máx. 128K · cutoff mai/2026 · thinking adaptativo ligado por padrão, profundidade por `effort` (low/medium/high/xhigh/max; padrão high) · posicionamento oficial: "For complex agentic coding and enterprise work". A Anthropic indica **Fable 5.1** "for demanding reasoning and long-horizon agentic work, or when your evals on Claude Opus 5 at higher effort still fall short". No Brain você não controla `effort`: só o texto do pedido. Preço oficial API: metade de Fable 5.1 ($5/$25 vs $10/$50 por MTok).

## Faça (citações em inglês são literais da página de prompting do Opus 5; frases em PT nos itens 2, 4 e 6 são adaptações dos exemplos oficiais, não citações)
1. **Especificação completa de uma vez:** alvo, restrições, critério de aceite, formato e tamanho — "it performs best when given the complete task specification up front and left to run".
2. **Escopo explícito em tarefa estreita:** "Entregue o que foi pedido, no escopo pedido. Decida rotinas sozinho; pergunte só se leituras diferentes do pedido gerarem trabalho materialmente diferente."
3. **Tamanho por instrução explícita** — "The effort parameter controls how much the model thinks rather than how much it says": peça "resposta focada e breve"; para documentos, "cubra a substância, sem seções de enchimento".
4. **Narração controlada:** "Antes da primeira ação, uma frase do que vai fazer; durante, avise só ao achar algo importante ou mudar de direção."
5. **Revisão de código: peça tudo, filtre depois** — "If your review prompt says 'only report high-severity issues' or 'be conservative,' the model may follow that instruction literally and report less; ask it to report everything and filter in a separate pass instead."
6. **Correções só quando importam:** "Corrija uma afirmação anterior apenas se o erro mudar código, conclusão ou decisão."

## Não faça
- **Não peça "verifique seu trabalho" nem "inclua um passo final de verificação"** — o modelo "verifies its own work without being told to"; instruções assim "cause over-verification on Claude Opus 5" e rechecagens redundantes "add cost without improving results".
- Não peça para "não pensar" nem para reproduzir o raciocínio interno como texto.
- Não empilhe regras contraditórias (ex.: "seja completo" + "seja conservador").

## Com as Skills Q1 (S0–S4)
Valem integralmente. A verificação prevista em S2 é de **estado externo** (reler o objeto após escrever) e a de S1 é **grounding** (citação por afirmação) — não são autocrítica, então ficam. Não acrescente rechecagens além delas.

## Quando escalar para Fable 5.1 (regra oficial)
Só quando os casos do piloto em Opus 5 ficarem abaixo do critério de aceite. Claim do fornecedor (não verificado aqui): no CursorBench 3.2, a max effort, "within 0.5% of Fable 5's peak score, but at half the cost per task" — contra Fable 5, não 5.1.

## Auditoria de fontes (2026-09-08)
8 de 10 citações reproduzidas VERBATIM em releitura; 1 completada nesta versão (item 3); 1 removida ("do not delegate work you can finish yourself…" — não reproduzível na releitura por truncamento da página, e o Brain não delega subagentes). Fatos de modelo: 10/10 confirmados.

## Teste que refuta esta calibração
Rodar os 24 casos do piloto em Opus 5 com e sem esta Skill (3 repetições). Se não reduzir afirmações sem suporte, tamanho excessivo ou verificações redundantes, a Skill sai. "Superior a Fable 5.1" é braço separado: só por tarefa, com número; sem execução, ganho não demonstrado.

## Origem
platform.claude.com/docs/en — about-claude/models/overview; about-claude/models/whats-new-opus-5; build-with-claude/prompt-engineering/prompting-claude-opus-5; prompt-engineering/prompting-claude-fable-5; anthropic.com/research/claude-opus-5. Consulta e auditoria de releitura: 2026-09-08. Substitui o módulo Claude de `anti-hallucination-provider-playbook` (Q1).
