---
name: evals-de-prompt-e-rag
description: Avaliação quantitativa e empírica de prompts, recuperação em RAG, precisão semântica de embeddings, fidelidade ao contexto e conformidade de schemas de saída com orçamentos de tokens.
category: "AI Agents & LLM Engineering"
---

# Evals de Prompt e RAG (Quantitative Prompt & RAG Evaluation)

Esta skill estabelece o arcabouço de testes automatizados e reprodutíveis para sistemas baseados em LLMs, RAG e orquestração de agentes autônomos.

---

## 🎯 1. Gatilho e Escopo
Ative sempre que houver:
* Alteração de system prompts ou instruções de nós de decisão.
* Atualização de estratégias de chunking, indexação vetorial ou Graph RAG.
* Migração de modelos fundamentais ou alteração de parâmetros (`temperature`, `top_p`).

---

## 📐 2. Métricas de Avaliação Mandatórias
1. **Fidelidade ao Contexto (Faithfulness):**
   * Mede se todas as afirmações geradas pela IA são sustentadas diretamente pelos documentos recuperados.
2. **Relevância da Resposta (Answer Relevance):**
   * Avalia se a resposta atende pontualmente à dúvida do usuário sem divagações.
3. **Precisão de Contexto (Context Precision):**
   * Mede a densidade de sinal relevante versus ruído nos chunks retornados pelo recuperador vetorial/gráfico.
4. **Validação de Schema (Structured Output Pass Rate):**
   * Taxa de sucesso na conformidade sintática e semântica com o schema Zod (deve ser 100%).
5. **Orçamento e Latência (Token Efficiency):**
   * Medição do custo em tokens por consulta e tempo até o primeiro token (TTFT).

---

## 🔄 3. Procedimento de Benchmark
* **Passo 1:** Executar bateria de avaliação com dataset dourado (Golden Dataset) de perguntas/respostas de referência.
* **Passo 2:** Calcular a pontuação média agregada (0.0 a 1.0).
* **Passo 3:** Bloquear o deploy se qualquer métrica regredir mais de 5% em relação à baseline.
