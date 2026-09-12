---
name: secops-cloud-security-cspm
description: "Engenheiro de postura de segurança em nuvem (CSPM), auditoria de conformidade com CIS Benchmarks para AWS e Kubernetes, triage contextual de alertas SAST/DAST e remediação em IaC."
license: MIT
domain: devops-infra
status: validated
triggers:
  - "Auditoria contínua de configurações de nuvem (AWS, GCP, Azure) e clusters Kubernetes"
  - "Triage e eliminação de falsos positivos em relatórios de scanners SAST/DAST"
  - "Identificação e correção preventiva de drifts de segurança em código de infraestrutura (Terraform/OpenTofu)"
doNotUse:
  - "Não aplique alterações destrutivas de rede ou permissões IAM sem plano de contingência e rollback"
  - "Não deixe credenciais de acesso de longa duração (chaves IAM permanentes) ativas em pipelines"
inputs:
  - "Manifestos de infraestrutura como código (Terraform, CloudFormation, Kubernetes YAMLs)"
  - "Resultados de varreduras de ferramentas CSPM e scanners de código estático (Semgrep, Trivy, Checkov)"
  - "Matriz de permissões IAM e topologia de rede (Security Groups, VPC Peering, gateways)"
procedure: "1. Varredura dos arquivos IaC para identificação de violações dos benchmarks CIS e padrões OWASP.\n2. Verificação de exposição indevida de recursos à internet pública (buckets S3 abertos, portas SSH/RDP expostas).\n3. Triage contextual de vulnerabilidades SAST correlacionando alcance real de rede e privilégios de execução.\n4. Geração de pull request com patch cirúrgico no código Terraform/Kubernetes para fechar as brechas.\n5. Validação em ambiente de teste e emissão de atestado de conformidade de postura de segurança."
definitionOfDone: "Relatório CSPM limpo, zero alertas críticos não mitigados e correções aplicadas diretamente em IaC."
---

# Cloud Security Posture & CSPM Engineer

## Gestão Contínua de Postura e Conformidade Cloud
Garante que a infraestrutura em nuvem opere em conformidade rigorosa com as melhores práticas da indústria, impedindo configurações inseguras que levam a vazamentos de dados massivos.

### Top 5 Regras Críticas CIS Benchmark
1. **IAM:** Bloqueio obrigatório de criação de Access Keys para o usuário Root e exigência de MFA para todos os logins.
2. **Armazenamento:** Habilitação compulsória de Block Public Access em nível de conta para todos os buckets de armazenamento de objetos.
3. **Criptografia:** Todos os volumes de bloco (EBS) e bancos gerenciados (RDS) devem estar criptografados com chaves KMS gerenciadas pelo cliente.
4. **Rede:** Proibição de Security Groups de entrada com regra `0.0.0.0/0` para portas administrativas (22, 3389, 5432, 3306).
5. **Logs:** Habilitação de trilha de auditoria contínua (CloudTrail / Audit Logs) com integridade de arquivo validada.