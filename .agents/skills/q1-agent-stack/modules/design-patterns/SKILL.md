---
id: design-patterns
name: design-patterns
description: "Operação e governança de design-patterns com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de design-patterns"
  - "Execução automatizada ou pipeline com requisitos de design-patterns"
  - "Auditoria de qualidade, conformidade ou arquitetura de design-patterns"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de design-patterns"
inputs:
  - "Contexto do projeto e parâmetros operacionais de design-patterns"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

# design-patterns

> Operação e governança de design-patterns com validação em malha fechada e evidência auditável.

## Quando Usar
- Quando houver solicitação ou tarefa envolvendo operações de design-patterns
- Execução automatizada ou pipeline com requisitos de design-patterns
- Auditoria de qualidade, conformidade ou arquitetura de design-patterns

## Quando NÃO Usar
- Não use para operações destrutivas sem aprovação humana explícita
- Não use fora do escopo homologado de design-patterns

## Entradas Requeridas
- Contexto do projeto e parâmetros operacionais de design-patterns
- Artefatos de entrada com contratos Zod validados

## Procedimento Operacional
1. Validar contratos estritos Zod dos dados de entrada.
2. Executar isolamento de escopo e verificação de pré-condições.
3. Processar regras de negócio e checagem de invariantes determinísticos.
4. Emitir evidência de conclusão e passar pelo gate de qualidade final.

## Definição de Pronto (DoD)
- Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados.
