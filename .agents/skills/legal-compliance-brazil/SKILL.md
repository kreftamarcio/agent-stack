---
name: legal-compliance-brazil
description: Matriz de conformidade legal brasileira para produtos de IA, scrapers e agentes de software. Abrange estritamente LGPD (Lei 13.709/2018), Marco Civil da Internet (Lei 12.965/2014) e Lei de Software (Lei 9.609/98).
---

# ⚖️ Matriz de Conformidade Legal e Diferencial Competitivo (Brasil)

## 1. Pilares Jurídicos Brasileiros
- **LGPD (Lei 13.709/2018):**
  - Raspagem legal restrita a dados manifestamente públicos com base legal explícita (Legítimo Interesse - Art. 7, IX; Cumprimento de Obrigação Legal - Art. 7, II).
  - Bloqueio algorítmico absoluto de dados pessoais sensíveis (Art. 5, II: biometria, saúde, convicção religiosa/política).
  - Criptografia e hashes irreversíveis (SHA-256) na identificação de registros para garantir anonimização (Art. 12).
- **Marco Civil da Internet (Lei 12.965/2014):**
  - Respeito à inviolabilidade e ao sigilo das comunicações (Art. 7, I).
  - Respeito às políticas de acesso de robôs (`robots.txt`) e limites de requisição por segundo (sem degradação de servidores públicos ou privados).
- **Lei do Software (Lei 9.609/98) & Direitos Autorais (Lei 9.610/98):**
  - Uso de licenças permissivas canônicas (MIT, Apache-2.0, BSD, CC0).
  - Proibição de engenharia reversa não autorizada e garantia de integridade autoral em qualquer derivado.

## 2. Contrato de Extração com Compliance Nativo (Python Pydantic)
```python
from pydantic import BaseModel, HttpUrl, Field
from datetime import datetime
from typing import Optional

class BrazilCompliantScrape(BaseModel):
    source_url: HttpUrl
    timestamp_utc: datetime = Field(default_factory=datetime.utcnow)
    legal_basis: str = "LGPD Art. 7, IX (Legítimo Interesse) / Art. 4, II (Pesquisa/Estatística)"
    contains_sensitive_pld: bool = False
    robots_txt_allowed: bool = True
    sha256_integrity: str
    anonymized_payload: dict
```
