---
id: driver
name: driver
description: "Operação e governança de driver com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de driver"
  - "Execução automatizada ou pipeline com requisitos de driver"
  - "Auditoria de qualidade, conformidade ou arquitetura de driver"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de driver"
inputs:
  - "Contexto do projeto e parâmetros operacionais de driver"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Expert driver with advanced skills in safe vehicle operation, route optimization, defensive driving, and fleet vehicle maintenance. Use when working on trip planning, driving safety, vehicle care, or transportation logistics. Use when: working with driver.