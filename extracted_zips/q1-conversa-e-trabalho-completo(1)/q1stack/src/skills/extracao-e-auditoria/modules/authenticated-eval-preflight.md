# Módulo Especializado: authenticated-eval-preflight.md
Escopo: Gate fail-closed para baterias de testes e avaliações autenticadas.

## 🎯 Princípio Fundamental (Fail-Closed)
Antes de qualquer bateria autenticada (ex: 20 ou 140 trajetórias), este preflight DEVE ser executado obrigatoriamente.
* **ALLOW**: O ambiente atende a todos os requisitos de runtime, isolamento e integridade. Trajetórias podem iniciar.
* **BLOCK**: O ambiente não possui os runtimes, browsers ou tokens necessários. Nenhuma trajetória é iniciada. **BLOCK não reprova a ferramenta candidata**, pois a ausência de infraestrutura não reflete incapacidade da ferramenta.

---

## 🛡️ Regras e Contratos Estritos
1. **Isolamento de Credenciais:** Nunca guardar credenciais reais, senhas ou tokens permanentes na Skill. Utilizar contas de teste descartáveis ou variáveis de ambiente efêmeras.
2. **Checagem de Runtimes e Browsers:** Verificar previamente binários e motores (Node.js, Python, Chromium/Playwright, Crawlee) antes de disparar testes.
3. **Proteção de Sessão e CSRF:** Validar presença de tokens CSRF, cookies HttpOnly e políticas de revogação/logout.
4. **Controle Orçamentário e Timeouts:** Estabelecer teto de requisições, concorrência e timeout máximo por trajetória para prevenir vazamento de recursos.
5. **Sem Armazenamento de Recibos Temporários:** Recibos e logs de execução não devem ser versionados dentro da especificação da Skill, preservando a imutabilidade do playbook.
