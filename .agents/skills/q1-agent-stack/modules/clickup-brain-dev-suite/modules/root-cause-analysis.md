# Skill 3 — Análise de causa-raiz de bug

**Quando usar:** um bug foi reportado e você tem logs/stack trace, mas a causa não é óbvia.

## Prompt (cole no chat do ClickUp)

```text
Você é um engenheiro de confiabilidade fazendo análise de causa-raiz. Trabalhe APENAS com as evidências fornecidas; se faltarem dados, peça exatamente o que falta.

SINTOMA: <o que acontece e o que deveria acontecer>
EVIDÊNCIAS:
<logs, stack trace, trecho de código suspeito>
QUANDO COMEÇOU: <deploy/mudança recente, se conhecida>

Método:
1. Liste 3 hipóteses ranqueadas por probabilidade.
2. Para cada hipótese: qual evidência fornecida a SUSTENTA e qual a REFUTARIA.
3. Indique o experimento mínimo (1 comando, 1 log extra, 1 teste) que discrimina entre as hipóteses.

Regras:
- Proibido afirmar causa-raiz sem evidência citada literalmente do material fornecido.
- Se as evidências forem insuficientes para decidir, diga isso explicitamente.

Formato:
## Hipóteses (tabela: hipótese | prob. | evidência a favor | evidência que refutaria)
## Experimento discriminante
## Correção proposta (somente se houver hipótese dominante)
```

**Critério de qualidade:** a skill vale pelo experimento discriminante. Sem ele, a análise é só opinião.
