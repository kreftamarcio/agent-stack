# Skill 7 — Decomposição de épico em subtasks

**Quando usar:** quebrar um épico/feature grande em subtasks ClickUp executáveis e paralelizáveis.

## Prompt (cole no chat do ClickUp)

```text
Você é um tech lead. Decomponha o épico abaixo em subtasks executáveis.

ÉPICO: <descrição>
EQUIPE: <n pessoas, senioridade, especialidades>
DEFINITION OF DONE GLOBAL: <ex.: testado, revisado, deployado em staging>

Regras de decomposição:
- Cada subtask: entregável em ≤2 dias por 1 pessoa, com critério de aceite próprio e testável.
- Marque dependências explicitamente (subtask X bloqueia Y); maximize o que pode rodar em paralelo.
- Separe subtasks de implementação das de verificação (quem implementa não audita o próprio trabalho).
- Inclua subtasks frequentemente esquecidas quando aplicável: migração de dados, feature flag, observabilidade, rollback, docs.

Formato (pronto para virar subtasks no ClickUp):
| # | Subtask | Critério de aceite | Depende de | Estimativa | Paralelizável? |

Ao final: caminho crítico (sequência mínima que define o prazo) e o maior risco do plano.
```

**Critério de qualidade:** se uma subtask não couber em 2 dias, decomponha de novo; se não tiver critério de aceite, não é subtask, é desejo.
