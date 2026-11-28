# tri-engine-router

Roteia a mesma pergunta para varios modelos, compara as respostas e registra a telemetria de custo e latencia em DuckDB.

## API publica

```python
import asyncio
from tri_engine_router import LLMConsensusValidator, TriEngineRouter

router = TriEngineRouter()
resposta = asyncio.run(router.route_async("explique KV-cache", force_provider="groq"))

consenso = asyncio.run(LLMConsensusValidator().evaluate_consensus("MLA reduz VRAM?"))
print(consenso.is_unanimous, consenso.latencies)
```

- `TriEngineRouter.route_async(prompt, force_provider=...)` devolve `EngineResponse` com `text` e `latency_ms`.
- `LLMConsensusValidator.evaluate_consensus(statement)`: consulta Gemini e Groq em paralelo, sintetiza e devolve `ConsensusResult` com `is_unanimous`, `gemini_opinion`, `groq_opinion`, `synthesized_verdict` e `latencies`.
- `RouterTelemetryRecorder`: grava cada chamada em DuckDB e resume por provedor e modelo em `get_summary_polars()`.

## Dependencias

`httpx`, `pydantic`, `duckdb`, `polars`, `loguru`.

## Testes

```bash
python -m unittest discover -s tests -v
```

A suite valida o contrato de API por AST. Roteamento e consenso nao tem teste: dependem de chave e de rede.

## Limites conhecidos

- **`analytics.py` tem caminho absoluto no default**: `/home/doido/05_meu_hub_privado/.../router_telemetry.duckdb`. Em outra maquina o gravador cai no `except` e so registra log. Deveria usar `Path.home()` ou variavel de ambiente.
- `is_unanimous` e busca de substring de `VERDADEIRO` e `FALSO` no texto livre dos modelos. Resposta em ingles ou com negacao composta quebra a logica. Precisa de extracao estruturada (JSON com schema).
- `_init_db` e `record_call` engolem a excecao: telemetria que falha em silencio esconde problema de producao.
- Chamada de telemetria nao e assincrona: DuckDB bloqueia a thread do evento.

## Status L9

Parseia, API declarada existe, sem segredo. Tres pontos com excecao silenciosa e um caminho de banco nao portavel: e a lib com mais divida para pagar antes de producao.
