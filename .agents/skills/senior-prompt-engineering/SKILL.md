---
name: senior-prompt-engineering
description: Engenharia de Prompt Sênior (Nível Staff / 5x Pull Shark) para Google Gemini Pro/Flash e Agentes Autônomos. Diretrizes de alto impacto, cache de contexto, extração estruturada de dados raspados e máxima densidade de tokens.
---

# 🎯 Engenharia de Prompt Sênior — Matriz de Produção

## 1. Arquitetura para Google Gemini (Pro & Flash)
- **Context Caching First:** Estruturar as regras invariáveis, esquemas JSON e exemplos no prefixo estático da mensagem para ativar context cache de tokens com custo reduzido e latência mínima.
- **Raciocínio Determinístico:** Substituir adjetivos vagos por especificações funcionais e limites matemáticos de amostragem.
- **Isolamento de Corpus:** Marcar dados raspados legalmente com tags semânticas `<scraped_source url="...">` para eliminar vazamento de instruções (Prompt Injection Guard).

## 2. Contrato de Extração Estruturada (Scraper Legal)
```python
from pydantic import BaseModel, HttpUrl
from typing import List

class LegalScrapedArtifact(BaseModel):
    url: HttpUrl
    license: str  # ex: MIT, Apache-2.0, BSD-3-Clause
    digest_sha256: str
    tokens_compressed: int
    core_insights: List[str]
```

## 3. Padrões de Produção (Pull Shark Standard)
- **Commits atômicos e auditados:** Todo scraping gera artefatos modulares com hash e proveniência legal.
- **Zero-Token Waste:** Sem preâmbulos, sem cumprimentos protocolares, foco absoluto em código executável e especificações técnicas de alta fidelidade.
