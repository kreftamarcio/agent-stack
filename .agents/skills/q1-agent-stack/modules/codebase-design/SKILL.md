---
id: codebase-design
name: codebase-design
description: "Operação e governança de codebase-design com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de codebase-design"
  - "Execução automatizada ou pipeline com requisitos de codebase-design"
  - "Auditoria de qualidade, conformidade ou arquitetura de codebase-design"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de codebase-design"
inputs:
  - "Contexto do projeto e parâmetros operacionais de codebase-design"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Shared vocabulary for designing deep modules. Use when the user wants to design or improve a module's interface, find deepening opportunities, decide where a seam goes, make code more testable or AI-navigable, or when another skill needs the deep-module vocabulary.