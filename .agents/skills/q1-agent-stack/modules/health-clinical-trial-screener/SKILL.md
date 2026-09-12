---
name: health-clinical-trial-screener
description: "Especialista em validação de protocolos clínicos, consulta ao repositório ClinicalTrials.gov, parsing de critérios de inclusão/exclusão e triagem automatizada de candidatos."
license: MIT
domain: cognitive-tools
status: validated
triggers:
  - "Consulta e extração de dados de protocolos de ensaios clínicos registrados no ClinicalTrials.gov (API v2)"
  - "Parsing estruturado de critérios de elegibilidade (inclusão e exclusão) a partir de texto médico livre"
  - "Triagem e correspondência (matching) de perfis de pacientes candidatos a estudos clínicos"
doNotUse:
  - "Não inclua pacientes em ensaios clínicos sem validação do termo de consentimento livre e esclarecido (TCLE)"
  - "Não ignore critérios de exclusão de segurança clínica relacionados a comorbidades renais ou hepáticas"
inputs:
  - "Identificador do ensaio clínico (NCT ID) ou protocolo completo do estudo"
  - "Perfil clínico do paciente (diagnósticos CID-10, idade, histórico de tratamentos prévios, exames)"
  - "Fase do estudo (Fase I a IV), patrocinador e centros de pesquisa ativos"
procedure: "1. Consulta à API do ClinicalTrials.gov e obtenção dos metadados completos do protocolo.\n2. Decomposição das regras de elegibilidade em predicados lógicos booleanos estritos.\n3. Avaliação de compatibilidade do histórico do paciente contra cada critério de inclusão e exclusão.\n4. Identificação de exames laboratoriais pendentes necessários para confirmação de elegibilidade.\n5. Emissão do relatório de triagem indicando compatibilidade (Aprovado para triagem, Inelegível, Dados Insuficientes)."
definitionOfDone: "Relatório de triagem clínica gerado com matching de critérios detalhado e status de elegibilidade."
---

# Clinical Trial Protocol & Screening Specialist

## Triagem Automatizada para Ensaios Clínicos
Otimiza a seleção de pacientes para estudos farmacológicos e clínicos, reduzindo o tempo de recrutamento e acelerando o desenvolvimento de novos tratamentos terapêuticos.

### Fluxo de Validação de Critérios
```typescript
interface EligibilityMatch {
  trialId: string; // Ex: NCT04567890
  patientId: string;
  eligible: boolean;
  inclusionPassed: string[];
  inclusionFailed: string[];
  exclusionViolated: string[];
  pendingLabs: string[];
}
```