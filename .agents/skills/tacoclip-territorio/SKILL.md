---
name: tacoclip-territorio
description: Delimitação e recorte territorial para o clipping de notícias, mapeando veículos locais, regionais e regras de prioridade geográfica.
---

# Q1 Skill: TACOCLIP Território & Recorte Regional

## 1. Objetivo
Mapear e filtrar a incidência de notícias de acordo com jurisdição, praça de cobertura e hierarquia de veículos de comunicação.

## 2. Invariantes
1. Cada item deve possuir praça territorial identificada.
2. Veículos sem jurisdição mapeada entram com fallback de território nacional/global.
3. Prevenção de falso positivo: proíbe atribuir relevância regional sem evidência textual.
