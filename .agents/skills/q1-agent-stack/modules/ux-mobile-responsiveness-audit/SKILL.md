---
id: ux-mobile-responsiveness-audit
name: ux-mobile-responsiveness-audit
description: "Operação e governança de ux-mobile-responsiveness-audit com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de ux-mobile-responsiveness-audit"
  - "Execução automatizada ou pipeline com requisitos de ux-mobile-responsiveness-audit"
  - "Auditoria de qualidade, conformidade ou arquitetura de ux-mobile-responsiveness-audit"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de ux-mobile-responsiveness-audit"
inputs:
  - "Contexto do projeto e parâmetros operacionais de ux-mobile-responsiveness-audit"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Run a structured mobile-responsiveness audit on a design, screen, or component — viewport adaptation and reflow, orientation, touch-target size and spacing, thumb reachability, mobile input ergonomics, gesture safety, and mobile readability/content priority. Produces a severity-rated issue list with concrete fixes. Use when reviewing whether a UI works on phones/tablets, or as a validation step after generating mobile or responsive UI.