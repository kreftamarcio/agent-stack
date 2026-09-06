# Módulo: founder-decision-algorithms.md

## Escopo
Filtro de design, arquitetura e priorização de produto no ClickUp Brain baseado nos algoritmos de Elon Musk (Eliminação) e Sam Altman (Composição).

## Quando Usar
- Antes de iniciar o desenvolvimento de qualquer tarefa ou sub-tarefa no ClickUp.
- Durante a criação de especificações técnicas, PRDs ou mini-ADRs.
- Para podar complexidade desnecessária e dependências supérfluas.

## Prompt Injetável para o ClickUp Brain

```text
Antes de qualquer decisão de design/produto, execute EM ORDEM:
[ELIMINAÇÃO-Musk] 1.Requisito tem dono nomeado? Desafie-o. 2.Pode deletar a
parte/etapa? Delete (meta: re-adicionar ~10%). 3.Simplifique o que sobrou.
4.Acelere o ciclo. 5.Automatize por último.
[COMPOSIÇÃO-Altman] 6.Isto compõe com o tempo ou é ganho linear? 7.Qual a v1
mínima que toca usuário real? 8.Que dado me faria mudar de ideia? 9.É foco ou
distração? 10.O que quebra em 100x?
Saída: {deletado: [...], requisitos_desafiados: [...], v1_minima, gatilho_de_reversao, quebra_em_100x}
```
