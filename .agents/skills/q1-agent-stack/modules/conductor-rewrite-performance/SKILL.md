---
id: conductor-rewrite-performance
name: conductor-rewrite-performance
description: "Operação e governança de conductor-rewrite-performance com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de conductor-rewrite-performance"
  - "Execução automatizada ou pipeline com requisitos de conductor-rewrite-performance"
  - "Auditoria de qualidade, conformidade ou arquitetura de conductor-rewrite-performance"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de conductor-rewrite-performance"
inputs:
  - "Contexto do projeto e parâmetros operacionais de conductor-rewrite-performance"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Use when building or optimizing a local-first desktop app with React, dealing with excessive re-renders during navigation, slow chat/list UIs with streaming content, or profiling a Tauri app without native Chrome DevTools access.