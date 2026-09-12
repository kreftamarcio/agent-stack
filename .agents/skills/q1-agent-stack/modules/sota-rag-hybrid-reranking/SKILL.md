---
name: sota-rag-hybrid-reranking
description: Arquitetura RAG híbrida de produção combinando BM25 esparso, vetores densos HNSW, re-ranqueamento ColBERT/Cohere e compressão contextual.
license: MIT
---

# SOTA RAG Hybrid Reranking

## Topologia do Pipeline
1. **Sparse Retrieval (BM25):** Recupera correspondências léxicas exatas e termos de domínio estritos.
2. **Dense Retrieval (HNSW / Qdrant):** Recupera similaridade semântica em espaço vetorial multidimensional (ex.: OpenAI text-embedding-3-large ou BGE-M3).
3. **Reciprocal Rank Fusion (RRF):** Funde os dois conjuntos de candidatos com peso configurável `k=60`.
4. **Cross-Encoder Reranking (ColBERT / Cohere Rerank v3):** Pontua relevância profunda das passagens top-N.
5. **Contextual Compression & Pruning:** Elimina tokens irrelevantes antes do prompt final para otimização de custo e atenção.

```python
# Exemplo de execução RRF e Reranking
from deepeval.metrics import FaithfulnessMetric, AnswerRelevancyMetric
# Validar fidelidade factual da resposta
```

## Limitações & Quando Não Usar
- Não use para buscas de documentos com menos de 50 registros onde busca vetorial bruta tem menor overhead.
- Cuidado com latência adicional: rerankers cruzados adicionam entre 40ms e 120ms por query.
