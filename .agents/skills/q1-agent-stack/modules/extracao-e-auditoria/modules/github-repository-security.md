# Módulo Especializado: github-repository-security.md
Escopo: Rulesets, CODEOWNERS, Actions, segredos, permissões e ataque.

## Procedimento de Execução
1. Auditoria de Colaboradores: Verificar membros com permissão de escrita/admin e garantir ausência de contas externas não autorizadas.
2. Auditoria de Chaves SSH e GPG: Listar todas as chaves associadas e atestar posse/validade.
3. Proteção de Branches: Conferir branch rulesets, bloqueio de force push e exigência de PR assinado.
4. Segredos e Variáveis de Ambiente: Garantir que nenhum token ou segredo esteja exposto em código aberto ou logs de Actions.
