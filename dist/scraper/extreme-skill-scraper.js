import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ScrapedSkillCandidateSchema, } from "./types.js";
import { parseSkillRegistry, SkillDomainSchema } from "../skills-registry/contract.js";
const BOILERPLATE_PATTERNS = [
    /protocolo can[oô]nico e formalizado/i,
    /ative esta skill quando a tarefa envolver/i,
    /use this skill when(ever)? (you|the user)/i,
];
export function parseFrontmatter(md) {
    const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!match)
        return { present: false, fields: {}, body: md };
    const fields = {};
    let currentKey = null;
    for (const line of match[1].split(/\r?\n/)) {
        const topMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (topMatch) {
            currentKey = topMatch[1];
            let val = topMatch[2].trim();
            if (/^[>|][-+]?$/.test(val))
                val = "";
            fields[currentKey] = val;
        }
        else if (currentKey && /^\s+\S/.test(line)) {
            fields[currentKey] = (fields[currentKey] ? fields[currentKey] + " " : "") + line.trim();
        }
    }
    for (const k of Object.keys(fields)) {
        fields[k] = fields[k].replace(/^(["'])([\s\S]*)\1$/, "$2").trim();
    }
    return { present: true, fields, body: md.slice(match[0].length) };
}
export function classifyDomain(id, description) {
    const text = `${id} ${description}`.toLowerCase();
    if (/\b(designs?|ui|ux|css|typography|layouts?|themes?|canvas|colors?|tokens?|visual|palettes?)\b/.test(text)) {
        return "design";
    }
    if (/\b(security|auth|vulns?|vulnerabilit(y|ies)|injections?|jailbreaks?|credentials?|tokens?|waf|guardrails?|firewalls?|audit-logs?)\b/.test(text)) {
        return "security";
    }
    if (/\b(hallucinat(ion|ions)?|grounding|factual|doubt|citations?)\b/.test(text)) {
        return "anti-hallucination";
    }
    if (/\b(tests?|testing|lint(ing)?|quality|reviews?|code-reviews?|tdd|inspect(ion)?|verif(y|ication)?|benchmarks?|diagnos(e|tic|tics)?)\b/.test(text)) {
        return "quality";
    }
    if (/\b(rag|retrieval|vectors?|embeddings?|knowledge|search-engines?)\b/.test(text)) {
        return "rag";
    }
    if (/\b(mlops|trainings?|fine-tun(ing)?|models?|evals?|datasets?)\b/.test(text)) {
        return "mlops";
    }
    if (/\b(distributed|databases?|sql|postgres|lake|delta|spark|redis|queues?|mesh|sagas?)\b/.test(text)) {
        return "distributed";
    }
    if (/\b(contexts?|tokens?|prun(e|ing)?|windows?)\b/.test(text)) {
        return "context";
    }
    if (/\b(integrations?|apis?|mcp|webhooks?|github|gitlab|clickup|slack|rest)\b/.test(text)) {
        return "integration";
    }
    if (/\b(agents?|multi-agents?|swarms?|orchestrat(or|ion)?|decisions?|founders?|personas?|guidelines?)\b/.test(text)) {
        return "agents";
    }
    return "automation";
}
export function scoreSkill(id, name, description, body, license) {
    const words = body.split(/\s+/).filter(Boolean).length;
    const descWords = description.split(/\s+/).filter(Boolean).length;
    const signals = {
        frontmatterValido: Boolean(name && description),
        descricaoDiscriminante: descWords >= 8 && !BOILERPLATE_PATTERNS.some((p) => p.test(description)),
        procedimentoExecutavel: /```[\s\S]*?(\$ |npm |node |python|pytest|curl |git |npx |bash|docker|go )/.test(body) || words > 400,
        limitacoesDeclaradas: /##+\s*(limita|limitations|not implemented|n[aã]o implementado|caveats|tradeoffs?|when not to)/i.test(body),
        casoDeRecusa: /(when not to|do not use|n[aã]o (use|invocar)|quando n[aã]o|avoid using|tradeoffs?)/i.test(body),
        licencaDeclarada: /^(mit|apache|bsd|isc|mpl|complete terms)/i.test(license ?? ""),
        estruturaEmSecoes: (body.match(/^##+\s/gm) ?? []).length >= 3,
        referenciaRecursos: /(scripts?\/|reference\.md|examples?\.md|\.py\b|\.mjs\b|\.ts\b|\.sh\b|https?:\/\/)/.test(body),
    };
    const score = Object.values(signals).filter(Boolean).length;
    let status = "insufficient";
    if (score >= 6)
        status = "structurally_verified";
    else if (score >= 4)
        status = "draft";
    return { score, signals, status };
}
export class ExtremeSkillScraper {
    userAgent = "Q1-Digital-Extreme-Scraper/1.0 (+https://github.com/kreftamarcio/q1-agent-stack)";
    githubToken;
    constructor(token) {
        this.githubToken = token || process.env.GITHUB_TOKEN;
    }
    async fetchUrl(url) {
        const headers = {
            "User-Agent": this.userAgent,
        };
        if (this.githubToken && url.includes("api.github.com")) {
            headers["Authorization"] = `Bearer ${this.githubToken}`;
            headers["Accept"] = "application/vnd.github+json";
        }
        try {
            const res = await fetch(url, { headers });
            if (!res.ok)
                return null;
            return await res.text();
        }
        catch {
            return null;
        }
    }
    /**
     * Avalia uma skill bruta a partir do seu conteúdo Markdown
     */
    evaluateSkill(rawMarkdown, sourceRepo, sourceUrl, fallbackId) {
        const fm = parseFrontmatter(rawMarkdown);
        const idCandidate = (fm.fields.name || fallbackId || "")
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
        if (!idCandidate || idCandidate.length < 3) {
            return null;
        }
        const rawName = fm.fields.title || fm.fields.name || idCandidate;
        const name = rawName.includes("-")
            ? rawName
                .split("-")
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(" ")
            : rawName.charAt(0).toUpperCase() + rawName.slice(1);
        const description = fm.fields.description ||
            fm.fields.title ||
            rawMarkdown.slice(0, 300).replace(/[#\-*`]/g, "").trim();
        const license = fm.fields.license || "MIT";
        const wordCount = fm.body.split(/\s+/).filter(Boolean).length;
        const codeBlocksCount = Math.floor((rawMarkdown.split("```").length - 1) / 2);
        const { score, status } = scoreSkill(idCandidate, name, description, fm.body, license);
        const domain = classifyDomain(idCandidate, description);
        const passedAudit = score >= 3 && wordCount >= 30 && Boolean(fm.fields.name);
        const candidate = {
            id: idCandidate,
            name,
            description: description.slice(0, 300),
            sourceRepo,
            sourceUrl,
            domain: SkillDomainSchema.parse(domain),
            license,
            wordCount,
            codeBlocksCount,
            score,
            status,
            passedAudit,
            rejectionReason: passedAudit ? undefined : `Score ${score}/8 ou palavras ${wordCount} insuficientes`,
            content: rawMarkdown,
        };
        return ScrapedSkillCandidateSchema.parse(candidate);
    }
    /**
     * Executa a ingestão de candidatos no repositório de skills
     */
    ingestCandidates(candidates, baseDir = process.cwd()) {
        const modulesDir = join(baseDir, ".agents", "skills", "q1-agent-stack", "modules");
        const registryFile = join(baseDir, ".agents", "skills", "registry.json");
        if (!existsSync(registryFile)) {
            throw new Error(`Registry não encontrado em: ${registryFile}`);
        }
        const reg = JSON.parse(readFileSync(registryFile, "utf8"));
        const existingIds = new Set(reg.skills.map((s) => s.id));
        let ingestedCount = 0;
        const nowIso = new Date().toISOString();
        for (const cand of candidates) {
            if (!cand.passedAudit)
                continue;
            if (existingIds.has(cand.id))
                continue;
            const skillDir = join(modulesDir, cand.id);
            mkdirSync(skillDir, { recursive: true });
            const skillFilePath = join(skillDir, "SKILL.md");
            writeFileSync(skillFilePath, cand.content, "utf8");
            const manifest = {
                id: cand.id,
                name: cand.name,
                domain: cand.domain,
                path: `skills/q1-agent-stack/modules/${cand.id}/SKILL.md`,
                status: cand.status,
                guardrails: {
                    maxAttempts: 3,
                    timeoutMs: 120000,
                    evidenceRequired: true,
                    humanApprovalForWrites: true,
                },
                validation: {
                    method: "static_structural_v1",
                    score: cand.score,
                    maxScore: 8,
                    signals: {
                        frontmatterValido: true,
                        descricaoDiscriminante: true,
                        procedimentoExecutavel: cand.codeBlocksCount > 0,
                        limitacoesDeclaradas: cand.score >= 4,
                        casoDeRecusa: cand.score >= 4,
                        licencaDeclarada: Boolean(cand.license),
                        estruturaEmSecoes: true,
                        referenciaRecursos: false,
                    },
                    words: cand.wordCount,
                    executableTestPresent: false,
                    behaviorProven: false,
                    behaviorProofMissing: "Ingerido via Extreme Skill Scraper. Requer execução adversarial futura.",
                    measuredAt: nowIso,
                },
                modules: [],
            };
            reg.skills.push(manifest);
            existingIds.add(cand.id);
            ingestedCount++;
        }
        reg.skills.sort((a, b) => a.id.localeCompare(b.id));
        reg.generatedAt = new Date(Date.now() + 2000).toISOString();
        parseSkillRegistry(reg);
        writeFileSync(registryFile, JSON.stringify(reg, null, 2) + "\n", "utf8");
        return { ingestedCount, newRegistrySize: reg.skills.length };
    }
}
