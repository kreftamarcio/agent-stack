# Módulo de Curação Editorial & Reconciliação Contábil (TACOCLIP)

## 1. Visão Geral & Escopo
O módulo Editor é o cérebro decisório de pareamento do clipping. Ele correlaciona matérias apuradas contra os briefings do cliente, classifica o canal de mídia, desambigua homônimos e produz o relatório consolidado com reconciliação matemática à prova de furos.

## 2. Taxonomia dos 7 Canais Canônicos de Mídia
Cada item é classificado exclusivamente em um dos 7 canais:
1. `EARNED`: Mídia espontânea conquistada (matérias jornalísticas em portais de notícia e imprensa independente).
2. `SHARED`: Menções distribuídas em redes sociais, fóruns públicos ou blogs de terceiros.
3. `OWNED`: Publicações em canais proprietários do cliente (site corporativo, assessoria oficial, blog institucional).
4. `AGENDA`: Pautas regulatórias ou prospectivas (diários oficiais, cronogramas de audiências públicas).
5. `BROADCAST`: Cobertura em rádio, televisão aberta ou fechada e podcasts broadcast.
6. `RELATED`: Menções de fornecedores, clientes ou parceiros citando indiretamente a entidade.
7. `UNMEASURED`: Canal ainda não classificado por ausência de métricas confiáveis. Não confundir com evidência inacessível: acesso bloqueado é status de acesso do item (dimensão separada e registrada à parte), não classificação de canal.

## 3. Algoritmo de Decisão & Desambiguação de Homônimos (decideMatch)
- **ACCEPT:** Entidade-alvo identificada, candidato com status `validated` e data dentro da janela com precisão comprovada (`exact` ou `day`). Confiança registrada: `comprovado`.
- **REVIEW:** Entidade-alvo identificada, porém com pendência de validação de prova (`identity_proof`) ou precisão temporal aproximada (`month`). Confiança registrada: `forte-evidência`.
- **REJECT:** Correspondência com `exclusionKeywords` (marcada `isHomonym: true`), publicação fora da janela temporal ou nenhuma entidade-alvo encontrada no título. Os valores de confiança seguem estritamente o `TacoClipConfidenceSchema` (`comprovado`, `forte-evidência`, `plausível`, `especulativo`).

## 4. Reconciliação Matemática & Invariante de Isolamento (reconcileCounts)
O `ClippingReport` só é emitido se atender às invariantes contábeis estritas:
1. `totalItems === acceptedCount + reviewCount + rejectedCount`.
2. `decisions.length === totalItems`.
3. `items.length === totalItems`.
4. Para todo item no relatório: `item.client_id === report.client_id` (Zero vazamento entre inquilinos).
