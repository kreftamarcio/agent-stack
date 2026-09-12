---
id: web-ui-best-practices
name: web-ui-best-practices
description: "Operação e governança de web-ui-best-practices com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de web-ui-best-practices"
  - "Execução automatizada ou pipeline com requisitos de web-ui-best-practices"
  - "Auditoria de qualidade, conformidade ou arquitetura de web-ui-best-practices"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de web-ui-best-practices"
inputs:
  - "Contexto do projeto e parâmetros operacionais de web-ui-best-practices"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Signs of taste in web UI. Use when building or reviewing web interfaces, dashboards, SaaS apps, or internal tools.