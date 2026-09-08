---
name: preflight-de-seguranca
description: Executa modelagem de ameaças (STRIDE), análise de fronteiras de confiança, inspeção de privilégios mínimos e validação fail-closed antes da execução de pipelines ou publicação de artefatos.
category: "Security & Compliance"
---

# Preflight de Segurança (Zero-Trust Security & Threat Modeling Gate)

Esta skill atua como um gate preventivo e automatizado para garantir que qualquer novo componente, nó de agente ou integração externa atenda aos padrões **NIST CSRC** e **OWASP ASVS 5**.

---

## 🎯 1. Gatilho e Escopo
Execute antes de:
* Habilitar novo endpoint de API ou webhook de agente.
* Integrar nova ferramenta externa (MCP ou plugin).
* Publicar pacotes npm ou liberar branches para produção.

---

## 🛡️ 2. Análise Estruturada por Dimensões (STRIDE)
1. **Spoofing (Falsificação de Identidade):**
   * Verificação obrigatória de autenticação via token Bearer criptograficamente assinado.
   * Proibição de confiança implícita em IP ou cabeçalhos não assinados (`X-Forwarded-For`).
2. **Tampering (Adulteração):**
   * Validação de integridade de payloads via hash SHA-256 e schemas Zod estritos.
3. **Repudiation (Repúdio):**
   * Registro imutável de logs de auditoria (`auditTraceHash`) para cada transação e nó.
4. **Information Disclosure (Vazamento de Informação):**
   * Sanitização de saídas de erro para que stack traces e variáveis de ambiente nunca cheguem ao usuário final.
   * Mascaramento automático de dados sensíveis (PII, tokens, chaves).
5. **Denial of Service (Negação de Serviço):**
   * Implementação de rate limiting e limites rígidos de concorrência por IP/usuário.
6. **Elevation of Privilege (Elevação de Privilégio):**
   * Aplicação estrita do princípio do privilégio mínimo (Least Privilege / RBAC).

---

## 📋 3. Veredito Final
* **ALLOW:** Nenhuma não conformidade encontrada; fronteiras de confiança isoladas.
* **BLOCK:** Falha em qualquer das dimensões de risco crítico. O pipeline para imediatamente.
