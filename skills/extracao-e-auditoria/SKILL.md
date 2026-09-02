---
name: extracao-e-auditoria
description: Executa a extração profunda de repositórios, análise forense de código e auditoria estática rigorosa em 5 gates (Gatilho, Procedimento, Limites, Evidência e Integridade de Claims), sincronizada com o ClickUp Brain.
---

# Extração e Auditoria de Repositórios & Código (ClickUp Brain Protocol)

Esta skill formaliza a extração e auditoria estática e operacional baseada nas diretrizes consolidadas no ClickUp Brain da Q1 Digital.

---

## 🎯 1. Os 5 Gates de Auditoria Estática Obrigatórios

Toda análise de módulo, repositório ou artefato deve passar rigorosamente pelos 5 gates:

1. **Gate 1: Gatilho e Escopo Claros**
   - Verificar se o objetivo do código/módulo é unívoco e delimita claramente suas entradas e saídas.
   - Rejeitar escopos ambíguos ou genéricos.

2. **Gate 2: Procedimento Operacional Determinístico**
   - O fluxo deve alterar o estado observável do sistema através de procedimentos verificáveis (ex: validação via Zod, hashes de rastreabilidade).

3. **Gate 3: Limites e Prevenção de Colisão**
   - Regras explícitas de quando NÃO usar.
   - Prevenção de duplicidade ou sobreposição com outros componentes da stack.

4. **Gate 4: Disciplina de Evidência e Efeitos Externos**
   - Nenhuma decisão pode ser tomada sem dados empíricos (contagem de arquivos, verificação de dependências, AST ou saída de compilação).
   - Efeitos externos (APIs, comandos destrutivos) devem ser isolados e monitorados.

5. **Gate 5: Ausência de Claims Falsos e Garantia de Integridade**
   - Proibição absoluta de termos vazios, alegações de autoridade sem suporte de código ou métricas não verificáveis.
   - Foco estrito em competências técnicas reais e comprovadas no código.

---

## 🔬 2. Procedimento de Extração de Repositórios

Para cada repositório analisado:
- **Inspeção de Dependências:** Mapear `dependencies` e `devDependencies` em `package.json`.
- **Inventário de Código de Negócio:** Distinguir código funcional de clientes de templates gerados por IDEs.
- **Detecção de Maturidade:** Avaliar a completude de rotas, componentes e testes automatizados.
- **Auditoria de Rastreabilidade:** Registrar hash SHA-256 do commit, data de atualização e status no ClickUp Brain.
