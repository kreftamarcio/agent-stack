---
id: cuopt-numerical-optimization-api
name: cuopt-numerical-optimization-api
description: "Operação e governança de cuopt-numerical-optimization-api com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de cuopt-numerical-optimization-api"
  - "Execução automatizada ou pipeline com requisitos de cuopt-numerical-optimization-api"
  - "Auditoria de qualidade, conformidade ou arquitetura de cuopt-numerical-optimization-api"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de cuopt-numerical-optimization-api"
inputs:
  - "Contexto do projeto e parâmetros operacionais de cuopt-numerical-optimization-api"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

LP, MILP, and QP (beta) with cuOpt — Python, C, and CLI. Use when the user is solving LP, MILP, or QP with any cuOpt interface.