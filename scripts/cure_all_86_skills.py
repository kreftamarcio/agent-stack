#!/usr/bin/env python3
"""
🛡️ Q1 AGENT STACK — CURA SISTEMÁTICA DE TRIGGERS SEMÂNTICOS EM 86 SKILLS CANDIDATAS
=====================================================================================
Analisa as 86 skills que não possuem triggers semânticos explícitos e injeta a seção
canônica '## Quando Usar (Triggers de Ativação)' imediatamente após o frontmatter YAML.
"""

import json
import os
import re
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REGISTRY_PATH = os.path.join(REPO_ROOT, "skills", "registry.json")

TRIGGER_PATTERN = re.compile(
    r"quando usar|triggers de ativação|when to use|when to apply|use this skill|use whenever|gatilho|ativação",
    re.IGNORECASE,
)

TRIGGER_TEMPLATES = {
    "clickup": [
        "gerenciamento e automação de tarefas no ClickUp",
        "criação, leitura e atualização de tarefas, listas e pastas do workspace",
        "integração entre agentes autônomos e a API do ClickUp",
    ],
    "clickup-mcp": [
        "execução de ferramentas do ClickUp via protocolo MCP",
        "leitura e manipulação de tarefas em contexto agêntico",
        "sincronização de backlog e sprints via MCP server",
    ],
    "second-brain": [
        "organização e síntese de conhecimento estruturado para agentes",
        "gestão de notas, ideias, projetos e recursos no estilo Second Brain",
        "recuperação rápida de contexto e aprendizados anteriores",
    ],
    "coding-agent": [
        "desenvolvimento autônomo de código com rigor e testes",
        "implementação de funcionalidades seguindo boas práticas de engenharia",
        "refatoração e navegação em bases de código complexas",
    ],
    "cursor-agent": [
        "orquestração de agentes de codificação em IDEs baseadas em Cursor",
        "execução assistida de comandos, edições cirúrgicas e auditoria",
        "aplicação de regras de contexto e diretrizes de projeto no Cursor",
    ],
    "zod": [
        "validação estrita de contratos de entrada e saída (I/O) em tempo de execução",
        "criação de schemas tipados para APIs, ferramentas e nós de grafos",
        "garantia de integridade estrutural e prevenção de dados mal formatados",
    ],
    "pydantic": [
        "modelagem de dados tipados e validação em Python",
        "construção de contratos de agentes e esquemas de configuração",
        "serialização determinística e parsing robusto de payloads",
    ],
    "fastapi": [
        "criação e consumo de APIs REST assíncronas de alta performance",
        "definição de rotas, dependências e injeção de contratos tipados",
        "estruturação de serviços de backend para sistemas agênticos",
    ],
    "tdd": [
        "ciclo de desenvolvimento orientado a testes (Red-Green-Refactor)",
        "escrita de testes unitários e de integração antes do código de produção",
        "garantia de regressão zero e cobertura determinística",
    ],
    "vitest": [
        "execução e escrita de testes rápidos em ecossistemas TypeScript e Node",
        "configuração de mocks, snapshots e suítes de teste concorrentes",
        "validação de comportamento de bibliotecas e nós agênticos",
    ],
    "playwright-testing": [
        "testes end-to-end (E2E) e automação de navegadores headless",
        "validação de fluxos de usuário, interfaces web e integrações completas",
        "auditoria de acessibilidade e regressão visual automatizada",
    ],
    "security-audit": [
        "auditoria de segurança estática e modelagem de ameaças (STRIDE)",
        "detecção de vulnerabilidades, injeções e vazamento de segredos",
        "revisão de dependências e superfícies de ataque em software",
    ],
    "sql-optimizer": [
        "otimização e tuning de consultas SQL em bancos relacionais",
        "análise de planos de execução (EXPLAIN ANALYZE) e índices",
        "eliminação de gargalos de I/O e consultas lentas em produção",
    ],
    "supabase": [
        "integração e arquitetura com backend Supabase e PostgreSQL",
        "configuração de Row Level Security (RLS) e políticas de acesso",
        "automação de banco em tempo real e edge functions",
    ],
    "mcp-builder": [
        "criação e especificação de servidores Model Context Protocol (MCP)",
        "definição de ferramentas, recursos e prompts padronizados",
        "teste e validação de comunicação stdio e sse entre agentes e MCPs",
    ],
    "prompt-engineering": [
        "engenharia e calibração de prompts avançados para LLMs",
        "aplicação de técnicas de Few-Shot, Chain-of-Thought e Grounding",
        "otimização de instruções de sistema para agentes autônomos",
    ],
    "multi-agent-patterns": [
        "orquestração e coordenação de múltiplos agentes com papéis distintos",
        "leilão de tarefas, handoffs acíclicos e comunicação inter-agentes",
        "prevenção de conflitos e deadlocks em enxames agênticos",
    ],
    "agent-orchestrator": [
        "orquestração centralizada de fluxos de agentes em grafos acíclicos dirigidos",
        "controle de transições de estado, falhas e circuit breakers",
        "roteamento determinístico de tarefas baseadas em intenção",
    ],
}


def infer_triggers(skill_id, name, desc, domain):
    if skill_id in TRIGGER_TEMPLATES:
        return TRIGGER_TEMPLATES[skill_id]

    triggers = []
    # Inferir a partir da descrição
    sentences = [s.strip() for s in desc.split(".") if len(s.strip()) > 15]
    if sentences:
        first = sentences[0].lower()
        triggers.append(f"necessidade de {first}")

    triggers.append(f"tarefas relacionadas a {name.lower()} no ecossistema de agentes")
    triggers.append(f"aplicação prática de {skill_id.replace('-', ' ')} sob arquitetura de IA")
    return triggers


def main():
    if not os.path.exists(REGISTRY_PATH):
        print(f"❌ Registry não encontrado em {REGISTRY_PATH}")
        sys.exit(1)

    with open(REGISTRY_PATH, "r", encoding="utf-8") as f:
        registry = json.load(f)

    skills = registry.get("skills", [])
    cured_count = 0
    already_valid_count = 0

    for s in skills:
        skill_id = s.get("id")
        skill_path = os.path.join(REPO_ROOT, s.get("path", ""))

        if not os.path.exists(skill_path):
            continue

        with open(skill_path, "r", encoding="utf-8") as f:
            content = f.read()

        if TRIGGER_PATTERN.search(content):
            already_valid_count += 1
            continue

        # Extrair frontmatter
        fm_match = re.match(r"^---\s*\n([\s\S]*?)\n---", content)
        if not fm_match:
            print(f"⚠️ Sem frontmatter em {skill_id}, pulando.")
            continue

        name = s.get("name", skill_id)
        desc = s.get("description", "")
        if not desc:
            # Tentar extrair do frontmatter
            desc_match = re.search(r"description:\s*([^\n]+)", fm_match.group(1))
            if desc_match:
                desc = desc_match.group(1).strip().strip("'\"")

        triggers = infer_triggers(skill_id, name, desc, s.get("domain", "agents"))

        trigger_section = (
            f"\n## Quando Usar (Triggers de Ativação)\n"
            f"Ative esta habilidade quando houver:\n"
            + "\n".join([f"- **{t.capitalize()}**" for t in triggers])
            + "\n\n"
        )

        # Injetar após o frontmatter
        header_end = fm_match.end()
        new_content = content[:header_end] + "\n" + trigger_section + content[header_end:].lstrip()

        with open(skill_path, "w", encoding="utf-8") as f:
            f.write(new_content)

        cured_count += 1
        print(f"  ✔ [CURADA] {skill_id}: Triggers semânticos injetados com sucesso.")

    print(f"\n==================================================")
    print(f"🏁 Total de skills já válidas: {already_valid_count}")
    print(f"✨ Total de skills curadas: {cured_count}")
    print(f"==================================================")


if __name__ == "__main__":
    main()
