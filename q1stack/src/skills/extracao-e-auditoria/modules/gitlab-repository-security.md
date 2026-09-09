# Módulo Especializado: gitlab-repository-security.md
Escopo: Protected branches, protected tags, deploy keys, access tokens, GitLab SAST/Secret Detection e regras de aprovação de MR.

## Procedimento de Execução
1. Auditoria de Membros e Papéis: Verificar permissões (`Owner`, `Maintainer`, `Developer`) e garantir ausência de contas externas não autorizadas.
2. Auditoria de Chaves SSH, Deploy Tokens e Project Access Tokens: Listar credenciais ativas e atestar validade e expiração.
3. Proteção de Ramos: Conferir regras de protected branches (`main`), bloqueio de force push e exigência de aprovações.
4. Segredos e Variáveis CI/CD: Garantir que variáveis de ambiente estejam marcadas como `Masked` e `Protected`, sem vazamento em logs públicos de jobs.
