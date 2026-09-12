---
id: model-training
name: model-training
description: "Operação e governança de model-training com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de model-training"
  - "Execução automatizada ou pipeline com requisitos de model-training"
  - "Auditoria de qualidade, conformidade ou arquitetura de model-training"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de model-training"
inputs:
  - "Contexto do projeto e parâmetros operacionais de model-training"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Train machine learning models end-to-end, covering data loading, preprocessing, architecture selection, training loops, validation, and checkpointing.