# Skill 2 — Code review estrito com IA

**Quando usar:** revisar um diff/trecho antes de abrir ou aprovar um MR.

## Prompt (cole no chat do ClickUp)

```text
Atue como revisor de código sênior e adversário: seu objetivo é encontrar problemas, não elogiar.
Você NÃO é o autor deste código e não deve completá-lo, apenas auditá-lo.

CÓDIGO/DIFF:
<cole o diff ou trecho>

CONTEXTO: <linguagem, framework, propósito da mudança>

Analise, nesta ordem: (1) corretude e edge cases, (2) segurança (injeção, segredos, validação de entrada), (3) concorrência/estado, (4) performance, (5) legibilidade.

Regras:
- Cada achado DEVE citar a linha exata e explicar o cenário de falha concreto.
- Proibido achado genérico ("considere adicionar testes"). Seja específico ou omita.
- Se não houver problemas em uma categoria, escreva "nada encontrado" e siga.

Formato:
| Severidade (bloqueante/alta/média/baixa) | Linha | Problema | Cenário de falha | Correção sugerida |

Ao final: veredicto APROVAR / APROVAR COM RESSALVAS / BLOQUEAR + justificativa em 1 frase.
```

**Critério de qualidade:** zero achados sem número de linha. Achado sem cenário de falha concreto = alucinação, descarte.
