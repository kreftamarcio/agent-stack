---
id: jobs-to-be-done
name: jobs-to-be-done
description: "Operação e governança de jobs-to-be-done com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de jobs-to-be-done"
  - "Execução automatizada ou pipeline com requisitos de jobs-to-be-done"
  - "Auditoria de qualidade, conformidade ou arquitetura de jobs-to-be-done"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de jobs-to-be-done"
inputs:
  - "Contexto do projeto e parâmetros operacionais de jobs-to-be-done"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Apply Jobs-to-be-Done framework for customer discovery and product strategy.