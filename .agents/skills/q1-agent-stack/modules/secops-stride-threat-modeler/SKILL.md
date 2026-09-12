---
name: secops-stride-threat-modeler
description: "Arquiteto de modelagem sistemática de ameaças utilizando a metodologia STRIDE, construção de diagramas de fluxo de dados (DFD), matriz MITRE ATT&CK e cálculo de risco DREAD."
license: MIT
domain: security-governance
status: validated
triggers:
  - "Desenho de arquitetura para novos sistemas corporativos ou refatoração crítica de microsserviços"
  - "Auditoria de segurança preventiva contra vetores de ataque antes da entrada em produção"
  - "Classificação e priorização de riscos de segurança em fluxos de autenticação e dados sensíveis"
doNotUse:
  - "Não use como substituto de testes práticos de invasão (pentest) em ambientes já deployados"
  - "Não descarte fronteiras de confiança em arquiteturas de nuvem baseadas em suposição de rede segura"
inputs:
  - "Diagrama de arquitetura da aplicação ou especificação detalhada de componentes e APIs"
  - "Fronteiras de confiança (trust boundaries), tipos de armazenamento de dados e canais de comunicação"
  - "Requisitos regulatórios e sensibilidade dos dados processados (PII, credenciais, segredos de negócio)"
procedure: "1. Decomposição da arquitetura em entidades externas, processos, armazenamentos de dados e fluxos de dados.\n2. Identificação das fronteiras de confiança onde dados cruzam perímetros de privilégio.\n3. Análise sistemática de cada elemento sob a taxonomia STRIDE:\n   - Spoofing (falsificação de identidade)\n   - Tampering (adulteração de dados)\n   - Repudiation (repúdio de ações)\n   - Information Disclosure (exposição de informações confidenciais)\n   - Denial of Service (negação de serviço)\n   - Elevation of Privilege (elevação de privilégio)\n4. Pontuação do risco de cada ameaça utilizando o framework DREAD (Damage, Reproducibility, Exploitability, Affected Users, Discoverability).\n5. Definição de contramedidas de arquitetura e controles compensatórios obrigatórios."
definitionOfDone: "Documento formal de modelagem de ameaças com DFD estruturado, tabela STRIDE/DREAD e mitigações prescritas."
---

# Threat Modeling & STRIDE Architect

## Segurança Orientada por Design (Security by Design)
A modelagem de ameaças permite identificar vulnerabilidades conceituais no papel ou no código antes que uma única linha seja colocada em produção, economizando custos e prevenindo brechas graves.

### Framework STRIDE vs Componentes de Software
| Elemento do DFD | Ameaças STRIDE Aplicáveis | Contramedida Canônica |
| :--- | :--- | :--- |
| **Entidade Externa** | Spoofing, Repudiation | Autenticação forte (MFA, mTLS), Assinatura digital |
| **Processo** | Todas as 6 categorias | Execução com princípio do menor privilégio, Validação de entrada Zod |
| **Fluxo de Dados** | Tampering, Info Disclosure, DoS | Criptografia em trânsito (TLS 1.3), Proteção de integridade HMAC |
| **Data Store** | Tampering, Info Disclosure, DoS | Criptografia em repouso (AES-256), Controle estrito de RBAC |