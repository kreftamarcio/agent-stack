---
id: qa-skill
name: qa-skill
description: "Operação e governança de qa-skill com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de qa-skill"
  - "Execução automatizada ou pipeline com requisitos de qa-skill"
  - "Auditoria de qualidade, conformidade ou arquitetura de qa-skill"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de qa-skill"
inputs:
  - "Contexto do projeto e parâmetros operacionais de qa-skill"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

QA kit — tools for the quality team to move faster, always with the GitHub issue as the source of truth. Use when someone from (or about) QA asks to: generate test cases from the acceptance criteria, write a bug report, decide what to retest (regression) from a PR, plan exploratory testing, automate tests (e2e/unit), do UX/accessibility QA, reproduce or verify a problem in production, or approve/reject a delivery (the QA gate). Triggers: "test cases", "test plan", "report a bug", "what should I retest", "exploratory testing", "automate tests", "validate this issue", "can this go to production?".