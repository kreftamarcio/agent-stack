# gemini-tank-core

Camada de integracao com Google Gemini Pro e Flash, com ferramentas de analise e scraping plugadas no modelo.

## API publica

```python
from gemini_tank_core import DuckDBAnalyticsTool, GeminiTankEngine, StealthScrapeTool, TankConfig

engine = GeminiTankEngine(config=TankConfig())
```

- `GeminiTankEngine`: orquestra a chamada ao Gemini.
- `TankConfig`: configuracao do motor.
- `DuckDBAnalyticsTool`: consulta analitica em DuckDB exposta como ferramenta do modelo.
- `StealthScrapeTool`: coleta de pagina exposta como ferramenta do modelo.

## Dependencias

`google-genai`, `duckdb`, `pydantic` e as dependencias de `extreme-stealth-crawl`. Instalar pelo workspace (`uv sync`).

## Variaveis de ambiente

`GEMINI_API_KEY`. Nunca commitar valor: use `.env` local com `chmod 600` ou o cofre do ambiente.

## Testes

```bash
python -m unittest discover -s tests -v
```

A suite valida o contrato de API por AST, sem importar o pacote. Nao existe teste de chamada ao modelo: isso exige chave e custa token.

## Limites conhecidos

- `engine.py` tem 15 KB em um unico arquivo: concentra configuracao, retry e montagem de prompt. Refatorar em modulos e pre-requisito para testar de verdade.
- Sem teste, qualquer mudanca de modelo ou de contrato da API do Gemini passa sem aviso.

## Status L9

Parseia, API declarada existe, sem stub, sem segredo. Cobertura funcional zero: maior arquivo e menor teste do conjunto.
