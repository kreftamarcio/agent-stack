# Skill 1 — Especificação técnica a partir de task

**Quando usar:** transformar uma task vaga do ClickUp em spec implementável antes de escrever código.

## Prompt (cole no chat do ClickUp)

```text
Você é um engenheiro de software sênior. Transforme a task abaixo em uma especificação técnica implementável.

TASK: <título e descrição da task>
STACK: <ex.: TypeScript 5.4 strict, Node 20, Zod, monorepo npm workspaces>
RESTRIÇÕES: <ex.: sem novas dependências; compatibilidade com API X>

Regras:
- Se algum requisito estiver ambíguo, liste as perguntas em aberto ANTES da spec; não invente respostas.
- Toda decisão deve citar o trecho da task que a justifica.

Formato da saída:
## Perguntas em aberto
## Objetivo (1 parágrafo)
## Requisitos funcionais (numerados, testáveis)
## Requisitos não-funcionais
## Contratos de I/O (schemas de entrada/saída)
## Fora de escopo
## Critérios de aceite (checklist)
```

**Critério de qualidade:** cada requisito funcional deve ser verificável por um teste. Se não for, devolva com `Reemita: requisito N não é testável.`
