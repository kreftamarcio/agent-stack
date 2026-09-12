---
name: health-hipaa-phi-anonymizer
description: "Auditor de privacidade em saúde e desidentificação de dados sensíveis (PHI), conformidade com HIPAA Safe Harbor e LGPD Art. 11, aplicável a prontuários eletrônicos FHIR/HL7."
license: Apache-2.0
domain: security-governance
status: validated
triggers:
  - "Anonimização ou pseudonimização de prontuários eletrônicos e dados de pacientes para pesquisa ou treino de IA"
  - "Auditoria de conformidade de sistemas de saúde com os 18 identificadores HIPAA e normas da LGPD"
  - "Higienização de exames laboratoriais e laudos médicos antes da exportação externa"
doNotUse:
  - "Não permita a retenção de identificadores diretos (CPF, RG, Nome, Prontuário) em datasets de treinamento de LLMs"
  - "Não assuma que dados de geolocalização granular (CEP de rua) são anônimos sem generalização espacial"
inputs:
  - "Registros de saúde eletrônicos estruturados (recursos FHIR JSON, mensagens HL7) ou texto não estruturado"
  - "Finalidade do tratamento de dados (pesquisa clínica, análise estatística, auditoria de sinistros)"
  - "Tabela de regras de generalização e mascaramento de atributos sensíveis"
procedure: "1. Varredura do texto e campos estruturados para identificação dos 18 elementos PHI (Protected Health Information).\n2. Aplicação de técnicas de mascaramento, substituição por pseudônimos criptográficos e perturbação temporal de datas.\n3. Generalização de dados geográficos mantendo apenas os 3 primeiros dígitos do CEP quando seguro.\n4. Verificação de risco de reidentificação por quase-identificadores (k-anonymity >= 5, l-diversity >= 2).\n5. Emissão do dataset desidentificado acompanhado de laudo pericial de conformidade e auditoria."
definitionOfDone: "Dataset de saúde integralmente higienizado com certificação de conformidade HIPAA/LGPD e laudo emitido."
---

# Clinical Data Privacy & HIPAA/LGPD Health Auditor

## Desidentificação de Dados Sensíveis de Saúde
Protege a confidencialidade do paciente permitindo o avanço de pesquisas clínicas e o treinamento de modelos de inteligência artificial médica sem violar legislações rigorosas de proteção à saúde.

### Os 18 Identificadores do Método HIPAA Safe Harbor
1. Nomes completos e iniciais;
2. Dados geográficos abaixo de nível estadual;
3. Todas as datas diretamente relacionadas ao indivíduo (nascimento, admissão, alta, óbito);
4. Números de telefone e fax;
5. Endereços de e-mail;
6. Números de Previdência Social, CPF e identidade;
7. Números de prontuário médico;
8. Números de beneficiário de plano de saúde;
9. Números de contas e cartões;
10. Números de certificados e licenças;
11. Identificadores de veículos e números de série;
12. Identificadores de dispositivos médicos e números de série;
13. URLs de sites web;
14. Endereços de Protocolo de Internet (IP);
15. Identificadores biométricos (impressão digital, retina);
16. Fotografias de rosto inteiro;
17. Qualquer outro número ou código característico exclusivo;
18. Idade acima de 89 anos deve ser agregada em categoria "90+".