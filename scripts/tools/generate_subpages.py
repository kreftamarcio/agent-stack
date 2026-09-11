#!/usr/bin/env python3
import json

catalog_path = '/home/marcio/Downloads/Hyper/all_extracted_skills/MASTER_CATALOG.json'
with open(catalog_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

skills = data.get('skills', [])
curated_tiers = {'enterprise_q1', 'official', 'curated_context7', 'curated_vercel', 'eval', 'top500'}
curated = [s for s in skills if s.get('tier') in curated_tiers]

unique_curated = {}
for s in curated:
    slug = s.get('slug') or s.get('name')
    if slug not in unique_curated or s.get('trust_score', 0) > unique_curated[slug].get('trust_score', 0):
        unique_curated[slug] = s

curated_list = sorted(unique_curated.values(), key=lambda x: x.get('trust_score', 0), reverse=True)

by_domain = {}
for s in curated_list:
    d = s.get('canonical_domain', 'Outros')
    by_domain.setdefault(d, []).append(s)

def build_domains_md(domain_names, title):
    md = [f"# {title}\n"]
    for dom in domain_names:
        if dom not in by_domain:
            continue
        dom_skills = by_domain[dom]
        md.append(f"## {dom} (`{len(dom_skills)} skills auditadas`)\n")
        md.append("| Skill ID / Nome | Coleção | Score | Gatilho Recomendado | Descrição Funcional |")
        md.append("| :--- | :--- | :--- | :--- | :--- |")
        for s in dom_skills[:15]:
            name = s.get('name', '')
            slug = s.get('slug', name)
            col = s.get('collection_name', '')
            score = s.get('trust_score', 0)
            trig = s.get('recommended_trigger', 'on_webhook_intent_dispatch')
            desc = (s.get('description', '') or '').replace('\n', ' ')[:90]
            md.append(f"| `{slug}` | {col} | `{score}` | `{trig}` | {desc}... |")
        if len(dom_skills) > 15:
            md.append(f"\n*+ {len(dom_skills) - 15} outras habilidades auditadas disponíveis neste domínio via busca semântica na Vercel.*\n")
        md.append("")
    return "\n".join(md)

p1 = build_domains_md([
    "🧠 AI, LLM & Multi-Agent Swarms",
    "🛠️ Coding, Architecture & DevOps",
    "🛡️ Security, Governance & Compliance",
    "🧪 QA, Testing, TDD & Evals"
], "🧠 Núcleo de Engenharia, IA, DevOps & Segurança (Skills Auditadas)")

p2 = build_domains_md([
    "🎨 Design, Frontend & UI/UX",
    "⚡ Workflows, Automations & Webhooks",
    "📊 Data, Scraping & MLOps",
    "📋 Product, Documentation & Management"
], "🎨 Núcleo de Frontend, Automações, Dados & Produto (Skills Auditadas)")

with open('/home/marcio/.gemini/antigravity-ide/scratch/brain_subpage1.md', 'w', encoding='utf-8') as f:
    f.write(p1)

with open('/home/marcio/.gemini/antigravity-ide/scratch/brain_subpage2.md', 'w', encoding='utf-8') as f:
    f.write(p2)

print("Subpage 1 generated successfully, length:", len(p1))
print("Subpage 2 generated successfully, length:", len(p2))
