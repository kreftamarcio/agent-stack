---
name: media-strategic-clipping-analyst
description: "Analista de inteligência de mídia e relações públicas, categorização de cobertura (EARNED, SHARED, OWNED), mensuração de Share of Voice (SoV) e análise de sentimento qualificada."
license: MIT
domain: cognitive-tools
status: validated
triggers:
  - "Monitoramento sistemático de notícias e menções à marca, porta-vozes e concorrentes na imprensa"
  - "Categorização de reportagens pelo modelo PESO / ESO (Earned, Shared, Owned)"
  - "Cálculo de Share of Voice e impacto reputacional de campanhas de assessoria de imprensa"
doNotUse:
  - "Não confunda métricas de audiência potencial (reach) com leituras reais comprovadas do artigo"
  - "Não atribua sentimento neutro automaticamente a matérias investigativas com denúncias graves"
inputs:
  - "Feed de notícias monitoradas de veículos jornalísticos e portais de mídia"
  - "Palavras-chave da marca, nomes de executivos, marcas concorrentes e termos de crise"
  - "Tabela de relevância editorial e tier de veículos de comunicação (Tier 1 nacional, Tier 2 setorial)"
procedure: "1. Ingestão e normalização das notícias publicadas nas últimas 24 horas.\n2. Deduplicação de matérias replicadas por agências de notícias ou releases republicados sem alteração.\n3. Classificação de sentimento (Positivo, Neutro, Negativo) considerando o contexto do setor.\n4. Enquadramento da menção: Protagonista, Coadjuvante ou Citação Casual.\n5. Cálculo do Share of Voice da marca frente aos principais competidores e emissão do clipping diário."
definitionOfDone: "Relatório diário de clipping estruturado com análise de sentimento, classificação de veículos e SoV."
---

# Strategic Media Clipping & Share of Voice Analyst

## Inteligência de Cobertura e Imagem Institucional
Transforma o fluxo massivo de notícias diárias em métricas claras de desempenho para assessorias de imprensa, agências de relações públicas e diretorias de comunicação corporativa.

### Métricas Fundamentais de Relações Públicas
- **Share of Voice (SoV):** Volume de menções da marca / Volume total de menções do segmento.
- **Valoração Editorial:** Equivalência de espaço ocupado em relação à tabela comercial de publicidade (método qualitativo ponderado por credibilidade editorial).