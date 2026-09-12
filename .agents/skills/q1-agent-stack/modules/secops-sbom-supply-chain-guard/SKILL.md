---
name: secops-sbom-supply-chain-guard
description: "Especialista em segurança da cadeia de suprimentos de software, firewall de dependências npm/pypi, geração e validação de Software Bill of Materials (SBOM CycloneDX/SPDX) e verificação criptográfica."
license: Apache-2.0
domain: security-governance
status: validated
triggers:
  - "Geração e auditoria de inventário de dependências e SBOM em pipelines de CI/CD"
  - "Detecção de vulnerabilidades conhecidas (CVEs), pacotes maliciosos ou typosquatting em bibliotecas"
  - "Assinatura e verificação de integridade de artefatos de build com Sigstore e Cosign"
doNotUse:
  - "Não permita builds de produção que baixem dependências diretas de repositórios não autenticados"
  - "Não ignore alertas de supply-chain marcados com CVSS >= 7.0 sem justificativa formal documentada"
inputs:
  - "Arquivos de lockfile do projeto (package-lock.json, pnpm-lock.yaml, poetry.lock, Cargo.lock)"
  - "Imagens de contêiner ou binários compilados gerados no processo de build"
  - "Política corporativa de licenciamento de software aberto e teto de risco de vulnerabilidades"
procedure: "1. Extração da árvore completa de dependências diretas e transitivas a partir do lockfile.\n2. Geração do SBOM no padrão CycloneDX ou SPDX com hashes criptográficos SHA-256 de cada componente.\n3. Cruzamento do inventário com bases de vulnerabilidades atualizadas (OSV, NVD, GitHub Advisory Database).\n4. Verificação de proveniência de build e assinatura dos commits e releases.\n5. Aplicação do gate de bloqueio (fail-closed) para qualquer componente com CVE crítica ou licença restritiva."
definitionOfDone: "SBOM gerado e validado em formato padrão, relatório de CVEs sem pendências críticas e atestação assinada."
---

# Software Supply-Chain & SBOM Gatekeeper

## Blindagem da Cadeia de Suprimentos de Software
Protege o ambiente contra ataques modernos onde invasores comprometem dependências de terceiros para injetar código malicioso silenciosamente na esteira de produção.

### Especificações Suportadas
- **CycloneDX v1.5/v1.6:** Formato moderno otimizado para análise de segurança de aplicações e dependências.
- **SPDX v2.3/v3.0:** Padrão ISO para inventário formal de software e conformidade de licenças abertas.
- **SLSA Nível 3:** Verificação de que o build foi executado em ambiente hermético e efêmero com proveniência verificável.