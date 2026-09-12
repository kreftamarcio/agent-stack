---
id: systematic-debugging
name: systematic-debugging
description: "Operação e governança de systematic-debugging com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de systematic-debugging"
  - "Execução automatizada ou pipeline com requisitos de systematic-debugging"
  - "Auditoria de qualidade, conformidade ou arquitetura de systematic-debugging"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de systematic-debugging"
inputs:
  - "Contexto do projeto e parâmetros operacionais de systematic-debugging"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Use when encountering any bug, test failure, or unexpected behavior, before proposing fixes