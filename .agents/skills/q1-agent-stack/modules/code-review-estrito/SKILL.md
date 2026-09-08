---
name: code-review-estrito
description: Executa code review rigoroso e estrito focado em invariantes de contratos Zod, tipagem TypeScript, concorrência, segurança e regressão, classificando achados em bloqueador, alto, médio ou sugestão.
category: "Coding, DevOps & Infra"
---

# Code Review Estrito (Strict Engineering & Security Review)

Esta skill aplica uma disciplina impiedosa e técnica na revisão de código, priorizando bugs reais, integridade de contratos e prevenção de regressões sobre preferências puramente estéticas.

---

## 🎯 1. Gatilho e Escopo
Use sempre que código for submetido para PR, merge, refatoração de grafos de IA ou quando um componente do monorepo for alterado.
* **Leitura Prévia Obrigatória:** Leia o contrato da interface, o diff do git e o contexto de execução antes de emitir qualquer parecer.
* **Proibição:** Não aprove código que não tenha passado pela validação do compilador (`tsc --noEmit`) ou suíte de testes unitários quando a execução for viável.

---

## 🔍 2. Classificação Canônica de Achados
Todo achado deve indicar: **arquivo**, **linha**, **impacto no contrato** e **correção concreta**:

1. 🔴 **Bloqueador (Blocker):**
   * Quebra de contrato Zod / falha de validação em runtime.
   * Vulnerabilidade de segurança (vazamento de credencial, injeção, acesso não autorizado).
   * Deadlock ou loop infinito sem circuit breaker.
2. 🟠 **Alto (High):**
   * Regressão de performance perceptível ou vazamento de memória em streams.
   * Tratamento de erro silencioso sem log ou métrica de observabilidade.
3. 🟡 **Médio (Medium):**
   * Código duplicado com risco de divergência futura.
   * Ausência de teste unitário para caso de borda importante.
4. 🔵 **Sugestão (Suggestion):**
   * Melhoria de legibilidade ou alinhamento com padrões idiomáticos do TypeScript.

---

## 🛡️ 3. Checklist de Invariantes Obrigatórios
- [ ] **Tipagem & Schemas:** Ausência de `any` implícito e tipagem estrita com Zod.
- [ ] **Idempotência:** Funções de transformação e nós do grafo devem ser idempotentes.
- [ ] **Circuit Breaker:** Toda chamada externa deve possuir timeout, backoff e limite de tentativas.
- [ ] **Tratamento Fail-Closed:** Em caso de exceção, o sistema deve falhar de forma segura sem vazar dados.
- [ ] **Testabilidade:** Bugs reportados devem incluir teste que falhe antes da correção e passe depois.
