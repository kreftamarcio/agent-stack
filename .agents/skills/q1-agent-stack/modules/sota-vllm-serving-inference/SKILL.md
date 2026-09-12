---
name: sota-vllm-serving-inference
description: Infraestrutura de inferência de altíssimo throughput com vLLM, PagedAttention, continuous batching, LiteLLM gateway e failover resiliente.
license: MIT
---

# SOTA vLLM Serving Inference

## Arquitetura de Produção
1. **PagedAttention:** Gerenciamento de memória de KV cache virtualizado sem fragmentação.
2. **Continuous Batching:** Empacotamento dinâmico de requisições em nível de iteração de token.
3. **LiteLLM Gateway:** Camada de roteamento, fallback para múltiplos provedores, balanceamento de carga e observabilidade.

```bash
# Start vLLM OpenAI-compatible server
python -m vllm.entrypoints.openai.api_server   --model meta-llama/Llama-3.1-8B-Instruct   --tensor-parallel-size 1   --gpu-memory-utilization 0.90   --max-model-len 8192
```

## Limitações & Quando Não Usar
- Não é adequado para ambientes serverless com cold-starts severos sem GPU dedicada.
