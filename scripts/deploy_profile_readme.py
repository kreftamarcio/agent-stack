#!/usr/bin/env python3
"""Deploy ultra-optimized GitHub profile README for kreftamarcio."""

import base64
import json
import subprocess
import sys

OWNER = "kreftamarcio"
REPO = "kreftamarcio"

README_CONTENT = """# 💎 Marcio Krefta — Elite Prompt Engineer & AI Systems Architect

<div align="center">

[![GitHub Developer Program](https://img.shields.io/badge/GitHub%20Developer%20Program-Diamond%20Tier%20💎-blueviolet?style=for-the-badge&logo=github)](https://github.com/kreftamarcio)
[![Prompt Engineering](https://img.shields.io/badge/Prompt%20Engineering-Master%20Architect-00C7B7?style=for-the-badge&logo=openai)](https://github.com/kreftamarcio/prompt-engineering-corpus)
[![Google Gemini Pro](https://img.shields.io/badge/Google%20Gemini-Pro%20%2F%20Flash%20Active-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![Google Antigravity](https://img.shields.io/badge/IDE-Google%20Antigravity-FF6F00?style=for-the-badge&logo=googlecloud)](https://github.com/kreftamarcio)

<p align="center">
  <b>Architecting High-Density Prompt Systems, Token-Optimized Agent Workflows & Autonomous Multi-Agent Loops</b>
</p>

</div>

---

### 🚀 Sobre Mim & Arquitetura de IA

- 💎 **Membro do GitHub Developer Program**: Desenvolvedor verificado focado no ecossistema de APIs, automações de PRs e ferramentas de IA de escala.
- 🧠 **Engenharia de Prompt & Context Engineering**: Especialista em meta-prompts, system instructions determinísticas, reasoning chains (CoT, ToT, ReAct) e compressão de contexto para economia extrema de tokens.
- ⚡ **Google Gemini & Antigravity IDE**: Desenvolvimento avançado com Gemini 1.5/2.0 Pro e Flash, Genkit, tool-calling multimodal e hubs de skills de engenharia de software autônoma.
- 🛡️ **AI Safety & Guardrails**: Defesa contra injeção de prompt, validação de saídas estruturadas com Pydantic/Instructor e benchmarking contínuo.

---

### 📊 GitHub Activity & Metrics

<div align="center">

<img src="https://github-readme-stats.vercel.app/api?username=kreftamarcio&show_icons=true&theme=tokyonight&hide_border=true&count_private=true" height="165" alt="Stats" />
<img src="https://github-readme-stats.vercel.app/api/top-langs/?username=kreftamarcio&layout=compact&theme=tokyonight&hide_border=true" height="165" alt="Languages" />

<br/>

<img src="https://github-readme-streak-stats.herokuapp.com/?user=kreftamarcio&theme=tokyonight&hide_border=true" alt="Streak Stats" />

</div>

---

### 🛠️ Stack Tecnológica & Especialidades

```yaml
Prompt Engineering:
  Techniques: [Chain-of-Thought, Tree-of-Thoughts, Few-Shot In-Context, ReAct, Self-Refine]
  Context Engineering: [Token Optimization, LLMLingua Compression, Semantic Chunking, HyDE]
  Guardrails & Formats: [Pydantic, Instructor, Outlines, JSON Schema Enforcement]

AI Engineering & Agents:
  Models: [Google Gemini 1.5/2.0 Pro/Flash, Claude 3.5 Sonnet, GPT-4o, DeepSeek-R1]
  Tooling: [Google Antigravity IDE, Genkit (Go/JS/Python), LiteLLM, Ollama]
  Agent Orchestration: [Skills Hubs, Autonomous PR Review, MCP Servers (Model Context Protocol)]

DevOps & Tooling:
  Environments: [GitHub Actions, Linux/Bash Scripting, Docker, Python 3.12+, TypeScript]
```

---

### 📂 Principais Repositórios & Projetos

- 🧠 **[prompt-engineering-corpus](https://github.com/kreftamarcio/prompt-engineering-corpus)** — Catálogo de 1,024 padrões de engenharia de prompt de produção, meta-prompts e benchmarks.
- ⚡ **[ai-engineer-skills-hub](https://github.com/kreftamarcio/ai-engineer-skills-hub)** — Hub de skills de engenharia de IA e agentes autônomos para Antigravity IDE.
- 🛡️ **[pr-guardiao](https://github.com/kreftamarcio/pr-guardiao)** — Agente autônomo de auditoria e revisão de Pull Requests.

---

<div align="center">
  <sub>⚡ Powered by Google Antigravity & GitHub Developer Program • Constante evolução com rigor técnico e zero alucinação</sub>
</div>
"""

def main():
    b64_content = base64.b64encode(README_CONTENT.encode("utf-8")).decode("utf-8")
    
    sha_proc = subprocess.run(
        ["gh", "api", f"repos/{OWNER}/{REPO}/contents/README.md", "--jq", ".sha"],
        capture_output=True, text=True
    )
    current_sha = sha_proc.stdout.strip()
    
    payload = {
        "message": "feat(profile): optimize elite Prompt Engineer & GitHub Developer Program README",
        "content": b64_content,
        "branch": "main"
    }
    if current_sha:
        payload["sha"] = current_sha
        
    put_proc = subprocess.run(
        ["gh", "api", f"repos/{OWNER}/{REPO}/contents/README.md", "-X", "PUT", "--input", "-"],
        input=json.dumps(payload), text=True, capture_output=True
    )
    if put_proc.returncode == 0:
        print("✅ Profile README atualizado com sucesso no GitHub!")
    else:
        print("❌ Erro ao atualizar profile README:", put_proc.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
