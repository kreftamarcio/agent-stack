#!/usr/bin/env python3
"""
Gemini & Antigravity Global Repositories Catalog
------------------------------------------------
Comprehensive registry of all world-class repositories for Google Gemini
and Google Antigravity IDE identified throughout the engineering session.
"""

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

# Complete Catalog of all repositories from the conversation
REPOSITORIES = {
    # ══════════ 1. GOOGLE GEMINI OFFICIAL ══════════
    "gemini-cookbook": {
        "repo": "google-gemini/cookbook",
        "category": "Google Gemini Oficial",
        "stars": "17.8k",
        "desc": "Exemplos oficiais, notebooks, function calling, multimodalidade e thinking models da Google."
    },
    "gemini-skills": {
        "repo": "google-gemini/gemini-skills",
        "category": "Google Gemini Oficial",
        "stars": "4.3k",
        "desc": "Skills oficiais para a Gemini API, Live API (streaming bidirecional) e Omni Flash API."
    },
    "gemini-fullstack": {
        "repo": "google-gemini/gemini-fullstack-langgraph-quickstart",
        "category": "Google Gemini Oficial",
        "stars": "18.3k",
        "desc": "Arquitetura fullstack de agentes autônomos com Gemini 2.5/3 e LangGraph."
    },
    "gcp-genai": {
        "repo": "GoogleCloudPlatform/generative-ai",
        "category": "Google Gemini Oficial",
        "stars": "17.8k",
        "desc": "Blueprints de Enterprise Gemini Agents, RAG corporativo e Vertex AI da GCP."
    },
    "google-skills": {
        "repo": "google/skills",
        "category": "Google Gemini Oficial",
        "stars": "Oficial",
        "desc": "Padrão oficial de Agent Skills do Google (Identity, Cloud, Ads, SecOps)."
    },
    "google-artemis": {
        "repo": "google/artemis",
        "category": "Google Gemini Oficial",
        "stars": "12.2k",
        "desc": "Framework oficial da Google de automação com 99%+ de acurácia, integrado ao Antigravity."
    },
    "stitch-skills": {
        "repo": "google-labs-code/stitch-skills",
        "category": "Google Gemini Oficial",
        "stars": "Google Labs",
        "desc": "Habilidades de design de elite, taste-design, enhance-prompt e web builders do Google Labs."
    },
    "conductor": {
        "repo": "gemini-cli-extensions/conductor",
        "category": "Google Gemini Oficial",
        "stars": "Oficial",
        "desc": "Extensão oficial do Gemini CLI para desenvolvimento orientado a especificações (SDD)."
    },
    "notebooklm": {
        "repo": "teng-lin/notebooklm-py",
        "category": "Google Gemini Oficial",
        "stars": "19.8k",
        "desc": "API e skill agentic não-oficial para Google Gemini Notebook e NotebookLM."
    },
    "opencode-antigravity": {
        "repo": "NoeFabris/opencode-antigravity-auth",
        "category": "Google Gemini Oficial",
        "stars": "10.9k",
        "desc": "Autenticação OAuth do Antigravity IDE e acesso aos rate limits do Gemini 3 Pro e Flash."
    },

    # ══════════ 2. GOOGLE ANTIGRAVITY IDE ECOSYSTEM ══════════
    "antigravity-vault": {
        "repo": "rmyndharis/antigravity-skills",
        "category": "Antigravity IDE",
        "stars": "1.8k",
        "desc": "Maior acervo curado do mundo de Agent Skills para Google Antigravity IDE."
    },
    "antigravity-advocate": {
        "repo": "rominirani/antigravity-skills",
        "category": "Antigravity IDE",
        "stars": "597",
        "desc": "Skills oficiais de Antigravity e Gemini CLI criadas por Google Dev Advocate Romin Irani."
    },
    "speckit-antigravity": {
        "repo": "compnew2006/Spec-Kit-Antigravity-Skills",
        "category": "Antigravity IDE",
        "stars": "72",
        "desc": "Sistema de skills agentics para Spec-Driven Development no Antigravity."
    },
    "antigravity-n8n": {
        "repo": "WilkoMarketing/antigravity-n8n-skills",
        "category": "Antigravity IDE",
        "stars": "102",
        "desc": "Skills para orquestração de workflows e automações n8n no Google Antigravity."
    },
    "hero-landing": {
        "repo": "nroadley/Creating-Oneshot-Hero-Landing-Pages",
        "category": "Antigravity IDE",
        "stars": "134",
        "desc": "Skill do Antigravity para geração em um clique de landing pages parallax de vídeo Omni."
    },
    "antigravity-manager": {
        "repo": "lbjlaq/Antigravity-Manager",
        "category": "Antigravity IDE",
        "stars": "32.3k",
        "desc": "Gerenciador e alternador profissional de contas Google AI Pro para Antigravity em Rust/Tauri."
    },
    "everything-antigravity": {
        "repo": "iamaanahmad/everything-antigravity",
        "category": "Antigravity IDE",
        "stars": "Curado",
        "desc": "Workflows essenciais do Antigravity: TDD, loop de verificação e padrões de backend."
    },
    "skills-chronicle": {
        "repo": "Zaious/Antigravity-Skills-Chronicle",
        "category": "Antigravity IDE",
        "stars": "37",
        "desc": "Dashboard visual de gerenciamento de skills, fluxos e regras para Antigravity."
    },

    # ══════════ 3. ENGENHARIA DE PROMPTS & SYSTEM PROMPTS ══════════
    "system-prompts-leaks": {
        "repo": "asgeirtj/system_prompts_leaks",
        "category": "Engenharia de Prompts",
        "stars": "69.8k",
        "desc": "Instruções de sistema oficiais vazadas: Gemini 3.8 Flash, 3.1 Pro, Antigravity CLI e DeepMind."
    },
    "claritas": {
        "repo": "elder-plinius/CL4R1T4S",
        "category": "Engenharia de Prompts",
        "stars": "51.3k",
        "desc": "Engenharia reversa de prompts de sistema de modelos Gemini, DeepMind e IA de ponta."
    },
    "langgpt": {
        "repo": "langgptai/LangGPT",
        "category": "Engenharia de Prompts",
        "stars": "12.6k",
        "desc": "O pioneiro e mais popular framework mundial de Structured Prompts e Meta-Prompting."
    },
    "prompt-guide": {
        "repo": "dair-ai/Prompt-Engineering-Guide",
        "category": "Engenharia de Prompts",
        "stars": "79.3k",
        "desc": "Guia definitivo mundial de Prompt Engineering, Context Engineering, RAG e AI Agents."
    },
    "nir-diamant": {
        "repo": "NirDiamant/Prompt_Engineering",
        "category": "Engenharia de Prompts",
        "stars": "7.9k",
        "desc": "22 técnicas práticas de engenharia de prompt avançada (Chain-of-thought, self-consistency)."
    },
    "prompts-chat": {
        "repo": "f/prompts.chat",
        "category": "Engenharia de Prompts",
        "stars": "173k",
        "desc": "Maior biblioteca aberta de prompts da história (antigo Awesome ChatGPT Prompts)."
    },
    "awesome-prompts": {
        "repo": "ai-boost/awesome-prompts",
        "category": "Engenharia de Prompts",
        "stars": "9.1k",
        "desc": "Prompts de alta performance curados dos melhores GPTs Store e papers de prompt attack/defense."
    },
    "loop-engineering": {
        "repo": "cobusgreyling/loop-engineering",
        "category": "Engenharia de Prompts",
        "stars": "11.6k",
        "desc": "Padrões práticos para orquestração de loops em agentes autônomos de código."
    },
    "promptfoo": {
        "repo": "promptfoo/promptfoo",
        "category": "Engenharia de Prompts",
        "stars": "26.1k",
        "desc": "Framework líder de testes, red-teaming e avaliação automatizada de prompts e RAG."
    },
    "banana-prompts": {
        "repo": "YouMind-OpenLab/awesome-nano-banana-pro-prompts",
        "category": "Engenharia de Prompts",
        "stars": "13.6k",
        "desc": "Mais de 10.000 prompts curados para o motor Gemini de geração visual Nano Banana Pro."
    },
    "fabric": {
        "repo": "danielmiessler/fabric",
        "category": "Engenharia de Prompts",
        "stars": "35k",
        "desc": "Framework open-source de engenharia de prompt modular para tarefas humanas e de código."
    },

    # ══════════ 4. AGENT HARNESSES & KNOWLEDGE GRAPHS ══════════
    "codegraph": {
        "repo": "colbymchenry/codegraph",
        "category": "Agent Harnesses",
        "stars": "74.3k",
        "desc": "Grafo de conhecimento de código pré-indexado que reduz 60%+ de chamadas e tokens no Antigravity."
    },
    "scientific-skills": {
        "repo": "K-Dense-AI/scientific-agent-skills",
        "category": "Agent Harnesses",
        "stars": "52.4k",
        "desc": "Biblioteca #1 de Agent Skills para ciência, dados e engenharia com 177 skills compatíveis com Antigravity."
    },
    "agentic-awesome-skills": {
        "repo": "sickn33/agentic-awesome-skills",
        "category": "Agent Harnesses",
        "stars": "48k",
        "desc": "Catálogo modular de mais de 2.700 playbooks instaláveis no formato SKILL.md."
    },
    "wshobson-agents": {
        "repo": "wshobson/agents",
        "category": "Agent Harnesses",
        "stars": "41k",
        "desc": "Marketplace de plugins agentics multi-harness com suporte nativo ao Google Antigravity."
    },
    "addyosmani-skills": {
        "repo": "addyosmani/agent-skills",
        "category": "Agent Harnesses",
        "stars": "Curado",
        "desc": "Skills de engenharia de software e performance criadas por Addy Osmani (Google Chrome Lead)."
    },
    "long-memory": {
        "repo": "CaviraOSS/LongMemory",
        "category": "Agent Harnesses",
        "stars": "6.8k",
        "desc": "Harness de memória de longo prazo persistente para agentes autônomos."
    },
    "graphify": {
        "repo": "Graphify-Labs/graphify",
        "category": "Agent Harnesses",
        "stars": "4.2k",
        "desc": "Construção de grafos de conhecimento e memória para agentes de IA."
    },
    "context-mode": {
        "repo": "mksglu/context-mode",
        "category": "Agent Harnesses",
        "stars": "2.8k",
        "desc": "Otimização de janela de contexto dinâmico para agentes em IDEs de IA."
    },
    "dspy": {
        "repo": "stanfordnlp/dspy",
        "category": "Compiladores & Evals",
        "stars": "24k",
        "desc": "Framework de Stanford para compilação algorítmica de prompts em vez de tentativa e erro."
    },
    "instructor": {
        "repo": "jxnl/instructor",
        "category": "Compiladores & Evals",
        "stars": "22k",
        "desc": "Outputs estruturados garantidos com Pydantic para APIs do Google Gemini."
    },
    "deepeval": {
        "repo": "confident-ai/deepeval",
        "category": "Compiladores & Evals",
        "stars": "11k",
        "desc": "Framework de testes unitários e CI/CD para LLMs e arquiteturas RAG."
    },
    "textgrad": {
        "repo": "zou-group/textgrad",
        "category": "Compiladores & Evals",
        "stars": "5.6k",
        "desc": "Otimização de prompts via gradiente textual baseada no PyTorch."
    }
}


def print_banner():
    print("""\033[1;32m
╔════════════════════════════════════════════════════════════════════════╗
║    🧙 GEMINI & ANTIGRAVITY — CATÁLOGO GLOBAL DE REPOSITÓRIOS DA CONVERSA   ║
╚════════════════════════════════════════════════════════════════════════╝\033[0m""")


def list_repos(category_filter: str = None):
    print_banner()
    categories = {}
    for key, data in REPOSITORIES.items():
        cat = data["category"]
        if category_filter and category_filter.lower() not in cat.lower():
            continue
        categories.setdefault(cat, []).append((key, data))

    for cat, items in categories.items():
        print(f"\n\033[1;33m═══ {cat.upper()} ({len(items)} repositórios) ═══\033[0m")
        for key, data in items:
            stars_badge = f"\033[1;33m⭐ {data['stars']:<6}\033[0m"
            key_badge = f"\033[1;36m{key:<22}\033[0m"
            repo_name = f"\033[1;32m{data['repo']:<45}\033[0m"
            print(f"  {key_badge} {stars_badge} {repo_name}")
            print(f"    ↳ {data['desc']}")

    print("\n\033[1;32mComandos rápidos:\033[0m")
    print("  repo-scrape <atalho>   → Scrape e otimização de tokens direto no Hub")
    print("  repo-clone <atalho>    → Shallow clone como repositório de referência")
    print("  repo-view <atalho>     → Abrir repo no GitHub CLI / Browser")


def search_repos(query: str):
    query_lower = query.lower()
    matches = []
    for key, data in REPOSITORIES.items():
        if (query_lower in key or
            query_lower in data["repo"].lower() or
            query_lower in data["desc"].lower() or
            query_lower in data["category"].lower()):
            matches.append((key, data))

    print(f"\n\033[1;32m🔍 Resultados para '{query}' ({len(matches)} encontrados):\033[0m\n")
    for key, data in matches:
        print(f"  \033[1;36m{key:<22}\033[0m \033[1;33m⭐ {data['stars']:<6}\033[0m \033[1;32m{data['repo']}\033[0m")
        print(f"    ↳ {data['desc']}\n")


def get_repo_full_name(key_or_name: str) -> str:
    clean = key_or_name.strip().lower()
    if clean in REPOSITORIES:
        return REPOSITORIES[clean]["repo"]
    for k, v in REPOSITORIES.items():
        if clean in v["repo"].lower() or clean == k:
            return v["repo"]
    return key_or_name


def main():
    parser = argparse.ArgumentParser(description="Catálogo Global de Repositórios Gemini e Antigravity")
    parser.add_argument("--list", action="store_true", help="Lista todos os repositórios do catálogo categorizados")
    parser.add_argument("--category", help="Filtra por categoria (ex: 'google', 'antigravity', 'prompts', 'agents')")
    parser.add_argument("--search", help="Busca por termo ou palavra-chave no catálogo")
    parser.add_argument("--resolve", help="Resolve um atalho para o nome completo 'owner/repo'")
    parser.add_argument("--json", action="store_true", help="Retorna a lista completa em JSON")

    args = parser.parse_args()

    if args.json:
        print(json.dumps(REPOSITORIES, indent=2, ensure_ascii=False))
    elif args.resolve:
        print(get_repo_full_name(args.resolve))
    elif args.search:
        search_repos(args.search)
    elif args.category:
        list_repos(args.category)
    else:
        list_repos()


if __name__ == "__main__":
    main()
