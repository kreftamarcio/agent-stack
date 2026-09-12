---
id: vercel-cli-with-tokens
name: vercel-cli-with-tokens
description: "Operação e governança de vercel-cli-with-tokens com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de vercel-cli-with-tokens"
  - "Execução automatizada ou pipeline com requisitos de vercel-cli-with-tokens"
  - "Auditoria de qualidade, conformidade ou arquitetura de vercel-cli-with-tokens"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de vercel-cli-with-tokens"
inputs:
  - "Contexto do projeto e parâmetros operacionais de vercel-cli-with-tokens"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Deploy and manage projects on Vercel using token-based authentication. Use when working with Vercel CLI using access tokens rather than interactive login — e.g. "deploy to vercel", "set up vercel", "add environment variables to vercel".