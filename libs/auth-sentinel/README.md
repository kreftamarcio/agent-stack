# auth-sentinel

Auditor de credenciais e saude de servicos de IA. Faz chamada real em cada provedor com a chave do ambiente, mede latencia e devolve a chave sempre mascarada.

## API publica

```python
import asyncio
from auth_sentinel import SentinelAuditor, mask_key

resultados = asyncio.run(SentinelAuditor().run_full_audit())
for r in resultados:
    print(r.service_name, r.status, r.latency_ms, r.masked_key)
```

- `SentinelAuditor.audit_service(name, category, key_env, test_url, headers_func, payload=None, method="GET")`: audita um servico. Sem chave no ambiente, devolve `status="EMPTY"` sem chamar a rede.
- `SentinelAuditor.run_full_audit()`: audita os 8 provedores de uma vez (GitHub, Gemini, Groq, Firecrawl, Tavily, Exa, Serper, Hugging Face) com `asyncio.gather`.
- `mask_key(secret)`: `abcd...wxyz` para chave longa, `ab***ij` para curta, `NAO CONFIGURADO` para vazia.
- `ServiceHealthResult`: modelo Pydantic com `service_name`, `category`, `key_name`, `masked_key`, `status`, `status_code`, `latency_ms`, `details`.

## Variaveis de ambiente

`GH_TOKEN`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `FIRECRAWL_API_KEY`, `TAVILY_API_KEY`, `EXA_API_KEY`, `SERPER_API_KEY`, `HF_TOKEN`. Carregadas por `python-dotenv`.

## Dependencias

`httpx`, `pydantic`, `python-dotenv`.

## Testes

```bash
python -m unittest discover -s tests -v
```

`mask_key` e testado pelo corpo real da funcao, extraido do arquivo por AST, entao o teste roda sem `httpx` instalado.

## Limites conhecidos

- Usa `asyncio.gather` em vez de `asyncio.TaskGroup` (padrao do Hub). Falha de um provedor nao cancela os outros, mas o tratamento e por excecao local.
- A chave do Gemini vai na query string (`?key=`), o que deixa o segredo em log de URL e de proxy. Deveria usar header.
- `audit_service` engole a excecao e devolve `status="ERROR"` com `details=str(e)`: a mensagem pode conter a chave em caso de URL malformada.

## Status L9

Parseia, API declarada existe, sem stub, sem segredo no codigo. O caminho de rede nao tem teste automatizado: exige chave real e internet.
