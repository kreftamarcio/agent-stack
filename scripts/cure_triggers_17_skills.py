#!/usr/bin/env python3
"""
scripts/cure_triggers_17_skills.py
Padronização da seção obrigatória 'Quando Usar (Triggers de Ativação)' nas 17 skills
que careciam de gatilho explícito no corpo do SKILL.md.
"""

import os

REPO_ROOT = "/home/marcio/.gemini/antigravity-ide/scratch/q1-agent-stack"
MODULES_DIR = os.path.join(REPO_ROOT, ".agents/skills/q1-agent-stack/modules")
HYPER_SKILLS_DIR = os.path.join(REPO_ROOT, "docs/hyperagent-export/skills")

SKILL_TRIGGERS = {
    "data-contract-design": "Use esta skill sempre que for necessário definir contratos executáveis de dados, compatibilidade de schemas (ODCS), propriedade, frescor e tratamento de falhas em datasets corporativos.",
    "data-lineage-provenance": "Use esta skill sempre que for necessário rastrear e mapear a linhagem de dados, transformações de ponta a ponta, impacto de alterações em tabelas ou auditoria de proveniência de dados.",
    "data-quality-expectations": "Use esta skill sempre que for necessário definir testes automatizados de qualidade de dados, expectativas estatísticas, validação de integridade referencial ou regras de aceitação de dados.",
    "delta-lake-table-design": "Use esta skill sempre que for necessário projetar ou otimizar tabelas Delta Lake, definir particionamento, Z-Ordering, compactação e controle de versão temporal (Time Travel).",
    "github-q1-agent-stack-pat": "Quando qualquer tarefa precisar ler ou alterar sheenabrantleybfl8f-png/ski e a integração GitHub do Hyperagent devolver 404/403; para provar acesso (verify-access); para ler conclusões de jobs e logs do GitHub Actions de um PR ou da main; para abrir PRs de correção no catálogo. Ativação e operação via REST API com fine-grained PAT.",
    "incremental-backfill-idempotency": "Use esta skill sempre que for necessário executar backfills incrementais de dados em lote, reprocessamento de partições históricas com garantia estrita de idempotência e zero duplicação.",
    "medallion-pipeline-contract": "Use esta skill sempre que for necessário estruturar ou auditar pipelines de dados na arquitetura Medalhão (Bronze, Silver, Gold), garantindo contratos formais entre as camadas de refinamento.",
    "postgres-explain-analyze": "Use esta skill sempre que for necessário diagnosticar planos de execução lentos no PostgreSQL via EXPLAIN (ANALYZE, BUFFERS), identificando seq scans, gargalos de I/O e memory spills.",
    "postgres-index-advisor": "Use esta skill sempre que for necessário projetar, auditar ou recomendar índices no PostgreSQL (B-Tree, GIN, BRIN, parciais), evitando índices redundantes ou não utilizados.",
    "postgres-migration-safety": "Use esta skill sempre que for necessário validar a segurança de migrações DDL no PostgreSQL em produção, prevenindo locks de tabela exclusivos (ACCESS EXCLUSIVE) e downtime.",
    "postgres-schema-design": "Use esta skill sempre que for necessário modelar schemas relacionais no PostgreSQL, normalização, constraints de integridade, tipos de dados adequados e convenções de nomenclatura.",
    "public-adoption-citation-metrics-apis": "Use esta skill sempre que for necessário coletar métricas públicas de adoção e citações em ecossistemas open-source (npm, PyPI, OpenAlex, arXiv, ecosyste.ms) para auditoria e inteligência técnica.",
    "public-ats-job-board-apis": "Use esta skill sempre que for necessário consultar vagas públicas em sistemas de ATS (Greenhouse, Lever, Ashby, Workable, SmartRecruiters, etc.) via APIs públicas sem autenticação.",
    "spark-performance-review": "Use esta skill sempre que for necessário analisar o desempenho de jobs Apache Spark, diagnosticar data skew, otimizar shuffles, broadcast joins e alocação de memória de executores.",
    "sql-query-review": "Use esta skill sempre que for necessário revisar e otimizar queries SQL complexas, garantindo sargability, evitando joins cartesianos e validando concorrência e locks.",
    "web-design-systems-wcag-cwv": "Use esta skill sempre que for necessário validar design tokens, conformidade de acessibilidade WCAG 2.2 (contraste, foco) e orçamentos de Core Web Vitals (LCP, CLS, INP) em pipelines de CI.",
    "zero-downtime-database-migration": "Use esta skill sempre que for necessário executar migrações de banco de dados com zero-downtime utilizando a estratégia expand-and-contract, dual-write e backfill idempotente em lote.",
}


def add_trigger_section(file_path, trigger_text):
    if not os.path.exists(file_path):
        return False
    with open(file_path, "r", encoding="utf-8") as fp:
        content = fp.read()

    # Se já tiver seção de Quando Usar, não duplica
    if "## Quando Usar" in content or "## Triggers de Ativação" in content:
        return False

    # Acha onde termina o frontmatter (segundo ---)
    parts = content.split("---", 2)
    if len(parts) >= 3:
        fm = parts[1]
        body = parts[2].lstrip()
        # Injeta logo após o primeiro título # se houver
        body_lines = body.split("\n")
        title_idx = 0
        for idx, line in enumerate(body_lines):
            if line.startswith("# "):
                title_idx = idx
                break
        
        trigger_md = f"\n## Quando Usar (Triggers de Ativação)\n- {trigger_text}\n"
        body_lines.insert(title_idx + 1, trigger_md)
        new_content = f"---{fm}---\n\n" + "\n".join(body_lines)
    else:
        new_content = f"## Quando Usar (Triggers de Ativação)\n- {trigger_text}\n\n" + content

    with open(file_path, "w", encoding="utf-8") as fp:
        fp.write(new_content)
    return True


def main():
    print("Iniciando injeção de gatilhos semânticos em 17 skills...")
    cured_count = 0

    for slug, text in SKILL_TRIGGERS.items():
        # 1. No diretório canônico de módulos
        mod_file = os.path.join(MODULES_DIR, slug, "SKILL.md")
        if add_trigger_section(mod_file, text):
            print(f"  ✔ [CURED] {slug} em modules/")
            cured_count += 1
        else:
            print(f"  - [SKIPPED/EXISTENT] {slug} em modules/")

        # 2. No docs/hyperagent-export/skills/ se existir
        hyper_file = os.path.join(HYPER_SKILLS_DIR, slug, "SKILL.md")
        if os.path.exists(hyper_file):
            add_trigger_section(hyper_file, text)

    print(f"\nFinalizado: {cured_count} arquivos atualizados.")


if __name__ == "__main__":
    main()
