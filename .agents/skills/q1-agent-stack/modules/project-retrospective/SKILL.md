---
id: project-retrospective
name: project-retrospective
description: "Operação e governança de project-retrospective com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de project-retrospective"
  - "Execução automatizada ou pipeline com requisitos de project-retrospective"
  - "Auditoria de qualidade, conformidade ou arquitetura de project-retrospective"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de project-retrospective"
inputs:
  - "Contexto do projeto e parâmetros operacionais de project-retrospective"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Generates LESSONS.md files capturing institutional knowledge and failures. Use when closing out projects or investigations.