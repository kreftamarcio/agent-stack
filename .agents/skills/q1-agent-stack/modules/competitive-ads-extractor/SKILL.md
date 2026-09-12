---
id: competitive-ads-extractor
name: competitive-ads-extractor
description: "Operação e governança de competitive-ads-extractor com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de competitive-ads-extractor"
  - "Execução automatizada ou pipeline com requisitos de competitive-ads-extractor"
  - "Auditoria de qualidade, conformidade ou arquitetura de competitive-ads-extractor"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de competitive-ads-extractor"
inputs:
  - "Contexto do projeto e parâmetros operacionais de competitive-ads-extractor"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Extracts and analyzes competitors' ads from ad libraries (Facebook, LinkedIn, etc.) to understand what messaging, problems, and creative approaches are working. Helps inspire and improve your own ad campaigns.