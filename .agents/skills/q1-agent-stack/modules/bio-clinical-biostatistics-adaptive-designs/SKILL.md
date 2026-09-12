---
id: bio-clinical-biostatistics-adaptive-designs
name: bio-clinical-biostatistics-adaptive-designs
description: "Operação e governança de bio-clinical-biostatistics-adaptive-designs com validação em malha fechada e evidência auditável."
domain: agents
license:
  spdx: MIT
  verdict: allow
  attribution: "Preservar aviso de copyright e termos da licença original."
status: validated
triggers:
  - "Quando houver solicitação ou tarefa envolvendo operações de bio-clinical-biostatistics-adaptive-designs"
  - "Execução automatizada ou pipeline com requisitos de bio-clinical-biostatistics-adaptive-designs"
  - "Auditoria de qualidade, conformidade ou arquitetura de bio-clinical-biostatistics-adaptive-designs"
doNotUse:
  - "Não use para operações destrutivas sem aprovação humana explícita"
  - "Não use fora do escopo homologado de bio-clinical-biostatistics-adaptive-designs"
inputs:
  - "Contexto do projeto e parâmetros operacionais de bio-clinical-biostatistics-adaptive-designs"
  - "Artefatos de entrada com contratos Zod validados"
procedure: "1. Validar contratos estritos Zod dos dados de entrada.\n2. Executar isolamento de escopo e verificação de pré-condições.\n3. Processar regras de negócio e checagem de invariantes determinísticos.\n4. Emitir evidência de conclusão e passar pelo gate de qualidade final."
definitionOfDone: "Execução bem-sucedida com exit code 0, evidência comprovada e contratos Zod validados."
---

Designs adaptive clinical trials including group-sequential (O'Brien-Fleming, Pocock, Lan-DeMets spending), sample-size re-estimation (blinded Friede-Kieser, unblinded Cui-Hung-Wang, Mehta-Pocock promising zone), seamless Phase 2/3 with treatment-arm selection, population enrichment, and response-adaptive randomisation. Covers FDA 2019 Final Adaptive Designs Guidance, FDA 2022 Master Protocols, and ICH E20 Step 2b/3 draft (June 2025, NOT final). Use when planning interim analyses, sample-size re-estimation, or master/platform-trial designs.