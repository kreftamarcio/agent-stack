---
name: review-de-arquitetura
description: Análise estrutural e arquitetural de grafos de agentes, decomposição de serviços, contratos de interface, topologia de estado, resiliência a falhas e desacoplamento de dependências.
category: "Data, ML & Research"
---

# Review de Arquitetura (Agentic Graph & Architecture Review)

Esta skill audita a integridade estrutural, escalabilidade e manutenibilidade da arquitetura de software, garantindo alinhamento com padrões de engenharia de software e grafos determinísticos.

---

## 🎯 1. Gatilho e Escopo
Execute antes de:
* Adicionar novos nós ou arestas no grafo de orquestração de agentes.
* Introduzir novas dependências no monorepo (`package.json`).
* Definir persistência de dados ou novos contratos entre módulos de domínio.

---

## 🏛️ 2. Dimensões de Avaliação Arquitetural
1. **Acoplamento e Coesão:**
   * Componentes devem ter responsabilidade única e interfaces mínimas bem delimitadas.
   * Proibição de acoplamento circular entre pacotes do monorepo.
2. **Topologia de Grafos e Estados:**
   * Nós de execução devem ser livres de efeitos colaterais ocultos.
   * Transições de estado devem ser observáveis e rastreáveis.
3. **Resiliência e Tolerância a Falhas:**
   * Circuit breakers em todas as fronteiras de rede.
   * Estratégias claras de fallback e recuperação de estado consistente.
4. **Idempotência de Operações:**
   * Garantia de que a reexecução do mesmo nó com os mesmos inputs produza o mesmo resultado sem duplicar efeitos no mundo externo.

---

## 📊 3. Critérios de Aprovação
* **Aprovado:** Arquitetura desacoplada, contratos Zod completos e testabilidade assegurada.
* **Reprovado:** Dependências cíclicas, ausência de tratamento de falha ou transições de estado opacas.
