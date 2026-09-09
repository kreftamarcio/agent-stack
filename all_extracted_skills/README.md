# 📦 Repositório Central de Agent Skills Auditadas & Extraídas

Repositório unificado e catalogado contendo **9,655 skills** (3,630 únicas deduplicadas) extraídas de todas as pastas e coleções do workspace `/home/marcio/Downloads/Hyper`.

## 📁 Estrutura de Diretórios
```
all_extracted_skills/
├── MASTER_CATALOG.json            # Base JSON tipada completa de todas as skills
├── MASTER_CATALOG_SUMMARY.json    # Métricas de execução e sumários de contagem
├── MASTER_INDEX.md                # Índice Markdown geral com links diretos
├── CATEGORIES_INDEX.md            # Índice navegável dividido pelos 8 Domínios Canônicos
└── collections/                   # Coleções organizadas com SKILL.md e metadata.json
    ├── q1_canonical/              # 55 skills canônicas do Q1 Stack
    ├── agents_last/               # 7 skills extraídas dos agentes de auditoria
    ├── official_providers/        # 279 skills de Anthropic, Google, Moonshot, Alibaba
    ├── context7_verified/         # 306 skills verificadas e hidratadas do Context7
    ├── vercel_v0/                 # 122 skills do ecossistema Vercel / Next.js / v0
    ├── eval_harness/              # 35 skills de calibração, benchmarks e fontes de eval
    ├── top500_curated/            # 500 skills do leaderboard skills.sh
    └── global_registry/           # 8.351 skills da comunidade global
```

## 🛡️ Invariantes Garantidos
- **100% de Arquivos SKILL.md Íntegros:** Nenhum arquivo vazio ou corrompido (< 50 bytes descartados).
- **Tipagem Canônica Estrita:** Todos os metadados contêm `id`, `name`, `slug`, `canonical_domain`, `tier`, `size_bytes` e `recommended_trigger`.
- **Gatilhos Determinísticos:** Integração pronta para automações ClickUp e agentes Antigravity.
