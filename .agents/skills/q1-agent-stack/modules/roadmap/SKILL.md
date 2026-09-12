---
id: roadmap
name: roadmap
description: "Operação e governança de roadmap com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de roadmap"
  - "Execução automatizada ou pipeline com requisitos de roadmap"
  - "Auditoria de qualidade, conformidade ou arquitetura de roadmap"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de roadmap"
inputs:
  - "Contexto do projeto e parâmetros operacionais de roadmap"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Plan and execute entire application builds. Generates phased delivery roadmaps, then executes them autonomously — phase by phase, committing at milestones, deploying, testing, and continuing until done or stuck. Modes: plan (generate roadmap), start (begin executing), resume (continue from where you left off), status (show progress). Triggers: 'roadmap', 'start building', 'resume the build', 'keep going', 'build the whole thing', 'execute the roadmap', 'what phase are we on'.