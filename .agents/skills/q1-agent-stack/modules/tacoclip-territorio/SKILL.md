---
name: tacoclip-territorio
description: Delimitação e recorte territorial para o clipping de notícias, mapeando veículos locais, regionais e regras de prioridade geográfica.
category: "Coding, DevOps & Infra"
---

# Q1 Skill: TACOCLIP Território & Recorte Regional

## 1. Objetivo
Mapear e filtrar a incidência de notícias de acordo com jurisdição, praça de cobertura e hierarquia de veículos de comunicação.

## 2. Invariantes
1. Cada item deve possuir praça territorial identificada.
2. Veículos sem jurisdição mapeada entram com fallback de território nacional/global.
3. Prevenção de falso positivo: proíbe atribuir relevância regional sem evidência textual.

## 3. Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa exigir delimitação geográfica, recorte territorial ou filtragem por veículos locais e regionais.
- Gatilho canônico para resolução de praças e escopos geográficos no clipping.

