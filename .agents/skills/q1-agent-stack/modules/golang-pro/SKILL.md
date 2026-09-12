---
id: golang-pro
name: golang-pro
description: "Operação e governança de golang-pro com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de golang-pro"
  - "Execução automatizada ou pipeline com requisitos de golang-pro"
  - "Auditoria de qualidade, conformidade ou arquitetura de golang-pro"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de golang-pro"
inputs:
  - "Contexto do projeto e parâmetros operacionais de golang-pro"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Implements concurrent Go patterns using goroutines and channels, designs and builds microservices with gRPC or REST, optimizes Go application performance with pprof, and enforces idiomatic Go with generics, interfaces, and robust error handling. Use when building Go applications requiring concurrent programming, microservices architecture, or high-performance systems. Invoke for goroutines, channels, Go generics, gRPC integration, CLI tools, benchmarks, or table-driven testing.