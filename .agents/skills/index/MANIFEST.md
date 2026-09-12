# 🗺️ Skills Index Manifest — sheenabrantleybfl8f-png/ski

> **Contrato de Leitura para Agentes (GitHub MCP):** Orçamento estrito de contexto.
> **1 leitura de manifesto** (este arquivo) + **1 leitura de shard** + **até 3 SKILL.md** por turno.

- **Total de Skills Registradas:** 9,894
- **Total de Hubs:** 5
- **Tamanho deste Manifesto:** < 8 KB

## 📂 Shards por Domínio (`by-domain/`)
Cada shard contém: `[{ id, name, path, status, hash }]` (< 200 KB por arquivo).

| Domínio | Skills | Shards Disponíveis |
| :--- | :---: | :--- |
| **agents** | 1,219 | [`by-domain/agents-part1.json`](by-domain/agents-part1.json), [`by-domain/agents-part2.json`](by-domain/agents-part2.json) |
| **anti-hallucination** | 42 | [`by-domain/anti-hallucination.json`](by-domain/anti-hallucination.json) |
| **automation** | 3,559 | [`by-domain/automation-part1.json`](by-domain/automation-part1.json), [`by-domain/automation-part2.json`](by-domain/automation-part2.json), [`by-domain/automation-part3.json`](by-domain/automation-part3.json), [`by-domain/automation-part4.json`](by-domain/automation-part4.json), [`by-domain/automation-part5.json`](by-domain/automation-part5.json) |
| **context** | 382 | [`by-domain/context.json`](by-domain/context.json) |
| **design** | 1,384 | [`by-domain/design-part1.json`](by-domain/design-part1.json), [`by-domain/design-part2.json`](by-domain/design-part2.json) |
| **distributed** | 85 | [`by-domain/distributed.json`](by-domain/distributed.json) |
| **integration** | 1,255 | [`by-domain/integration-part1.json`](by-domain/integration-part1.json), [`by-domain/integration-part2.json`](by-domain/integration-part2.json) |
| **mlops** | 309 | [`by-domain/mlops.json`](by-domain/mlops.json) |
| **plugins** | 12 | [`by-domain/plugins.json`](by-domain/plugins.json) |
| **quality** | 1,007 | [`by-domain/quality-part1.json`](by-domain/quality-part1.json), [`by-domain/quality-part2.json`](by-domain/quality-part2.json) |
| **rag** | 93 | [`by-domain/rag.json`](by-domain/rag.json) |
| **security** | 547 | [`by-domain/security.json`](by-domain/security.json) |

## 📊 Shards por Status (`by-status/`)

| Status | Skills | Shards Disponíveis |
| :--- | :---: | :--- |
| **draft** | 2 | [`by-status/draft.json`](by-status/draft.json) |
| **insufficient** | 1 | [`by-status/insufficient.json`](by-status/insufficient.json) |
| **structurally_verified** | 789 | [`by-status/structurally_verified-part1.json`](by-status/structurally_verified-part1.json), [`by-status/structurally_verified-part2.json`](by-status/structurally_verified-part2.json) |
| **validated** | 9,102 | [`by-status/validated-part1.json`](by-status/validated-part1.json), [`by-status/validated-part2.json`](by-status/validated-part2.json), [`by-status/validated-part3.json`](by-status/validated-part3.json), [`by-status/validated-part4.json`](by-status/validated-part4.json), [`by-status/validated-part5.json`](by-status/validated-part5.json), [`by-status/validated-part6.json`](by-status/validated-part6.json), [`by-status/validated-part7.json`](by-status/validated-part7.json), [`by-status/validated-part8.json`](by-status/validated-part8.json), [`by-status/validated-part9.json`](by-status/validated-part9.json), [`by-status/validated-part10.json`](by-status/validated-part10.json), [`by-status/validated-part11.json`](by-status/validated-part11.json), [`by-status/validated-part12.json`](by-status/validated-part12.json), [`by-status/validated-part13.json`](by-status/validated-part13.json) |

## 🏢 Mapa dos Hubs Principais
Consulte [`hubs.json`](hubs.json) para o detalhamento estruturado.

| Hub | Módulos | Validados | Domínios Principais |
| :--- | :---: | :---: | :--- |
| `authenticated-tech-48h` | 15 | 11 | agents, anti-hallucination, automation |
| `authenticated-tech-today` | 21 | 20 | agents, automation, context |
| `github-extracted` | 231 | 231 | agents, automation, context |
| `q1-agent-stack` | 9626 | 8839 | agents, anti-hallucination, automation |
| `q1-whatsapp-os` | 1 | 1 | integration |

## ⚡ Como o ClickUp Brain Deve Consultar
1. **Passo 1:** Leia este `MANIFEST.md` para identificar o shard relevante pelo domínio da tarefa.
2. **Passo 2:** Leia o shard JSON específico (ex: `by-domain/security.json`).
3. **Passo 3:** Obtenha o `path` exato e leia apenas o `SKILL.md` necessário (ex: `skills/q1-agent-stack/modules/stride/SKILL.md`).
