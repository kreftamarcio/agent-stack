# extreme-stealth-crawl

Motor de scraping e crawling com TLS/JA3 impersonation, parser HTML em C e fallback em malha de servicos pagos.

## API publica

```python
from extreme_stealth_crawl import FastHTMLDoc, ScrapingMeshRouter, StealthCrawler

doc = FastHTMLDoc("<a href='/x'>oi</a><h1>titulo</h1>")
doc.css_first("h1")   # 'titulo'
doc.links()           # ['/x']
```

- `FastHTMLDoc(html)`: parser Lexbor em C, com `css(selector)`, `css_first(selector)`, `attributes(selector, nome)` e `links()`. Mede `init_time_ms` na construcao.
- `StealthCrawler` e `AsyncStealthCrawler`: coleta com impersonation de TLS via `curl_cffi`.
- `ScrapedPage`: resultado da coleta.
- `ScrapingMeshRouter`: fallback em cadeia Local, Firecrawl, Tavily, Exa quando o acesso direto e barrado.

## Dependencias

`curl_cffi`, `selectolax`, `trafilatura`, `httpx`. Instalar pelo workspace do repositorio (`uv sync`), nao isolado.

## Testes

```bash
python -m unittest discover -s tests -v
```

A suite valida o contrato de API por AST, sem importar o pacote: `selectolax` e `curl_cffi` nao estao disponiveis em runner limpo. Comportamento de parse e de fallback ainda nao tem teste de unidade.

## Limites conhecidos

- `FastHTMLDoc` depende de binario C (`selectolax`). Sem build compativel, import falha.
- O mesh gasta credito de servico pago por fallback: nao ha rate limit nem orcamento implementado nesta camada.
- Scraping de terceiros e responsabilidade de quem opera: respeite robots.txt, termos de uso e LGPD.

## Status L9

Parseia, API declarada existe, sem stub marcado, sem segredo. Cobertura funcional ainda zero: e a lib com maior risco de regressao silenciosa.
