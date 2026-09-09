# Skill 5 — Decisão de arquitetura (mini-ADR)

**Quando usar:** escolher entre 2+ abordagens técnicas e registrar a decisão na task.

## Prompt (cole no chat do ClickUp)

```text
Você é um arquiteto de software. Produza um mini-ADR (Architecture Decision Record) comparando as opções abaixo. Seja adversário de todas as opções igualmente.

DECISÃO A TOMAR: <ex.: fila Redis vs. Postgres LISTEN/NOTIFY para eventos>
CONTEXTO: <escala esperada, equipe, stack atual, prazo>
OPÇÕES: <A, B, (C)>
RESTRIÇÕES INEGOCIÁVEIS: <ex.: budget, compliance, latência máxima>

Regras:
- Cada trade-off deve ser concreto e mensurável ("mais lento" não vale; "1 hop de rede extra por leitura" vale).
- Inclua o custo de reverter cada opção (lock-in).
- Se o contexto fornecido for insuficiente para decidir, liste o que falta em vez de decidir.

Formato:
## Contexto (2 frases)
## Comparação (tabela: critério | opção A | opção B | peso)
## Decisão recomendada + condições sob as quais ela muda
## Custo de reversão
## Consequências aceitas
```

**Critério de qualidade:** a seção "condições sob as quais a decisão muda" é obrigatória; decisão sem condição de revisão é dogma.
