---
name: fintech-fraud-aml-detector
description: "Especialista em detecção de fraude transacional em tempo real, prevenção à lavagem de dinheiro (AML/PLD), conformidade com regras COAF/BACEN e análise de grafos de vínculos."
license: Apache-2.0
domain: security-governance
status: validated
triggers:
  - "Quando for detectada anomalia transacional em pagamentos instantâneos (PIX, TED, cartão de crédito)"
  - "Investigação de operações suspeitas de lavagem de dinheiro com múltiplos beneficiários intercalados"
  - "Triagem e geração de dossiês de comunicação obrigatória para o COAF / SISCOAF"
doNotUse:
  - "Não use para bloqueio cautelar irreversível de contas sem fundamentação legal e trilha de auditoria formal"
  - "Não execute em transações offline ou não liquidadas sem dados cadastrais de contraparte"
inputs:
  - "Stream de eventos transacionais (timestamp, valor, geolocalização do dispositivo, chave PIX/cartão, IP)"
  - "Score de biometria comportamental e dados de fingerprint de dispositivo"
  - "Listas restritivas globais e nacionais (OFAC, PEP - Pessoas Politicamente Expostas, CEIS, CNEP)"
procedure: "1. Ingestão do payload transacional e cruzamento imediato com regras duras (velocity checks e blacklists).\n2. Avaliação de anomalia via ensemble de grafos e árvore de decisão isolada (Isolation Forest).\n3. Verificação de PEP e titularidade de contas contra listas oficiais atualizadas.\n4. Classificação do nível de risco: Liberar, Desafiar (Step-up MFA / Selfie) ou Bloqueio Cautelar Preventivo.\n5. Registro em trilha forense imutável com evidência SHA-256 para subsidiar reporte ao SISCOAF quando aplicável."
definitionOfDone: "Decisão transacional tomada em < 200ms com justificativa analítica, score de fraude e log forense auditável."
---

# Transactional Fraud & AML Detector

## Motor de Inteligência em Grafos e Detecção de Anomalias
Este agente opera na camada de autorização de pagamentos e liquidação em tempo real, mitigando fraudes como contas laranjas (mule accounts), invasão de conta (ATO) e golpes de engenharia social no ecossistema PIX.

### Regras de Negócio e Circuit Breakers
- **Velocity Check:** Mais de 3 transferências atípicas para chaves PIX recém-cadastradas em menos de 10 minutos aciona step-up obrigatório.
- **Análise de Saltos:** Transações fora do polígono geográfico habitual do usuário com delta de tempo fisicamente impossível geram bloqueio imediato.
- **Comunicação COAF:** Operações cumulativas acima de R$ 50.000,00 em espécie ou fragmentadas em curto período são marcadas para reporte compulsório.