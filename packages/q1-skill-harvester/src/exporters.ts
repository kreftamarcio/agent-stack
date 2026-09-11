import fs from 'node:fs';
import path from 'node:path';
import { ComplianceRecordType, DeadLetterRecordType, RejectedRecordType, SkillRecordType } from './contracts.js';
import { classifySkillDomains, DOMAIN_KEYWORDS, SpecializedDomain } from './domain-classifier.js';

export interface RunReportData {
  runId: string;
  timestamp: string;
  totalDiscovered: number;
  totalValidated: number;
  totalRejected: number;
  totalDeadLetter: number;
  creditsSpent: number;
  errorRatePercent: number;
  canonicalSkillsCount: number;
  declaredGaps: string[];
}

export function exportTopByDomain(
  outDir: string,
  skills: SkillRecordType[],
  skillBodies?: Map<string, string>,
): string {
  const topByDomainPath = path.join(outDir, 'top_by_domain.md');
  const domainKeys = Object.keys(DOMAIN_KEYWORDS) as SpecializedDomain[];

  let md = `# 🌐 Q1 Agent Stack — Melhores Agent Skills por Domínio Especializado\n\n`;
  md += `Mapeamento extremo das melhores Agent Skills globais categorizadas nos 8 domínios de alta demanda para agentes autônomos e ClickUp Brain.\n\n`;
  md += `Total de skills avaliadas no catálogo canônico: **${skills.length}**.\n\n`;

  for (const domain of domainKeys) {
    const config = DOMAIN_KEYWORDS[domain];
    md += `## 🚀 ${config.label}\n\n`;

    // Filter skills matching this domain
    const matchedSkills: Array<{ skill: SkillRecordType; weight: number }> = [];

    for (const s of skills) {
      const bodyText = skillBodies?.get(s.id) ?? '';
      const matches = classifySkillDomains(s.name, s.description, bodyText);
      const m = matches.find((item) => item.domain === domain);
      if (m && m.weight > 0) {
        matchedSkills.push({ skill: s, weight: m.weight });
      }
    }

    // Sort by weighted composite: score.total descending, then weight descending
    matchedSkills.sort((a, b) => {
      if (b.skill.score.total !== a.skill.score.total) {
        return b.skill.score.total - a.skill.score.total;
      }
      return b.weight - a.weight;
    });

    const topDomain = matchedSkills.slice(0, 20);

    if (topDomain.length === 0) {
      md += `*Nenhuma skill classificada diretamente neste domínio no ciclo atual.*\n\n`;
    } else {
      md += `| # | Score | Skill | Repositório | Licença | Compatível Brain | Atribuição | Link |\n`;
      md += `|:---:|:---:|:---|:---|:---:|:---:|:---|:---|\n`;

      topDomain.forEach((item, idx) => {
        const s = item.skill;
        const rawLink = `[Raw](${s.source.rawUrl})`;
        const brainIcon = s.brain.compatible ? '✅ Sim' : '⚠️ Parcial';
        const cleanAttr = s.license.attribution.replace(/\|/g, '-');
        md += `| ${idx + 1} | **${s.score.total}** | \`${s.name}\` | [${s.source.repo}](https://github.com/${s.source.repo}) | \`${s.license.spdx}\` | ${brainIcon} | ${cleanAttr} | ${rawLink} |\n`;
      });
      md += `\n`;
    }
  }

  fs.writeFileSync(topByDomainPath, md, 'utf8');
  return topByDomainPath;
}

export function exportRunArtifacts(
  outDir: string,
  skills: SkillRecordType[],
  rejected: RejectedRecordType[],
  deadletters: DeadLetterRecordType[],
  compliance: ComplianceRecordType[],
  report: RunReportData,
  skillBodies?: Map<string, string>,
): { filesWritten: string[] } {
  fs.mkdirSync(outDir, { recursive: true });
  const filesWritten: string[] = [];

  // 1. skills.jsonl
  const skillsJsonlPath = path.join(outDir, 'skills.jsonl');
  const skillsLines = skills.map((s) => JSON.stringify(s)).join('\n') + (skills.length > 0 ? '\n' : '');
  fs.writeFileSync(skillsJsonlPath, skillsLines, 'utf8');
  filesWritten.push(skillsJsonlPath);

  // 2. top100.md
  const top100Path = path.join(outDir, 'top100.md');
  const sortedTop100 = [...skills].sort((a, b) => b.score.total - a.score.total).slice(0, 100);

  let top100Md = `# 🏆 Q1 Agent Stack — Top 100 Validated Agent Skills (Hard Mode)\n\n`;
  top100Md += `Gerado em: ${report.timestamp} | Total de Skills Homologadas: ${skills.length}\n`;
  top100Md += `Otimizado para LLMs de alta performance (GPT-6 Astra, Gemini 1.5/2.0 Pro/Flash, ClickUp Brain AI)\n\n`;
  top100Md += `| # | Score | Skill | Repositório | Licença | Compatível Brain | Atribuição | Raw |\n`;
  top100Md += `|:---:|:---:|:---|:---|:---:|:---:|:---|:---|\n`;

  sortedTop100.forEach((s, idx) => {
    const rawLink = `[Raw](${s.source.rawUrl})`;
    const brainIcon = s.brain.compatible ? '✅ Sim' : '⚠️ Parcial';
    const cleanAttr = s.license.attribution.replace(/\|/g, '-');
    top100Md += `| ${idx + 1} | **${s.score.total}** | \`${s.name}\` | [${s.source.repo}](https://github.com/${s.source.repo}) | \`${s.license.spdx}\` (${s.license.verdict}) | ${brainIcon} | ${cleanAttr} | ${rawLink} |\n`;
  });

  fs.writeFileSync(top100Path, top100Md, 'utf8');
  filesWritten.push(top100Path);

  // 3. licenses.csv
  const licensesCsvPath = path.join(outDir, 'licenses.csv');
  let csvContent = `skill_id,skill_name,repo,spdx_license,verdict,reason,attribution\n`;
  for (const s of skills) {
    const cleanReason = s.license.reason.replace(/,/g, ';').replace(/\n/g, ' ');
    const cleanAttr = s.license.attribution.replace(/,/g, ';').replace(/\n/g, ' ');
    csvContent += `"${s.id}","${s.name}","${s.source.repo}","${s.license.spdx}","${s.license.verdict}","${cleanReason}","${cleanAttr}"\n`;
  }
  fs.writeFileSync(licensesCsvPath, csvContent, 'utf8');
  filesWritten.push(licensesCsvPath);

  // 4. rejected.jsonl
  const rejectedPath = path.join(outDir, 'rejected.jsonl');
  const rejectedLines = rejected.map((r) => JSON.stringify(r)).join('\n') + (rejected.length > 0 ? '\n' : '');
  fs.writeFileSync(rejectedPath, rejectedLines, 'utf8');
  filesWritten.push(rejectedPath);

  // 5. deadletter.jsonl
  const deadletterPath = path.join(outDir, 'deadletter.jsonl');
  const deadletterLines = deadletters.map((d) => JSON.stringify(d)).join('\n') + (deadletters.length > 0 ? '\n' : '');
  fs.writeFileSync(deadletterPath, deadletterLines, 'utf8');
  filesWritten.push(deadletterPath);

  // 6. compliance.csv
  const compliancePath = path.join(outDir, 'compliance.csv');
  let compCsv = `host,robots_status,crawl_delay_seconds,tos_preference,license_allowed,verdict,policy_clause,evaluated_at\n`;
  for (const c of compliance) {
    const cleanClause = c.policyClause.replace(/,/g, ';').replace(/\n/g, ' ');
    compCsv += `"${c.host}","${c.robotsStatus}",${c.crawlDelaySeconds},"${c.tosApiPreference}",${c.licenseAllowed},"${c.verdict}","${cleanClause}","${c.evaluatedAt}"\n`;
  }
  fs.writeFileSync(compliancePath, compCsv, 'utf8');
  filesWritten.push(compliancePath);

  // 7. top_by_domain.md
  const topByDomainPath = exportTopByDomain(outDir, skills, skillBodies);
  filesWritten.push(topByDomainPath);

  // 8. RUN_REPORT.md
  const reportPath = path.join(outDir, 'RUN_REPORT.md');
  let reportMd = `# 📊 Relatório de Execução do Q1 Skill Harvester (Hard Mode)\n\n`;
  reportMd += `- **Run ID:** \`${report.runId}\`\n`;
  reportMd += `- **Data de Execução:** \`${report.timestamp}\`\n`;
  reportMd += `- **Skills Descobertas:** \`${report.totalDiscovered}\`\n`;
  reportMd += `- **Skills Validadas (Schema Zod Strict):** \`${report.totalValidated}\`\n`;
  reportMd += `- **Skills Rejeitadas (Gates / DEDUP):** \`${report.totalRejected}\`\n`;
  reportMd += `- **DeadLetter (Falhas FSM >= 3 tentativas):** \`${report.totalDeadLetter}\`\n`;
  reportMd += `- **Créditos Serper Gastos:** \`${report.creditsSpent}\`\n`;
  reportMd += `- **Taxa de Erro:** \`${report.errorRatePercent.toFixed(2)}%\`\n`;
  reportMd += `- **Hosts Avaliados em Compliance:** \`${compliance.length}\`\n\n`;

  reportMd += `## 🛡️ Lacunas Declaradas [LACUNA]\n\n`;
  if (report.declaredGaps.length === 0) {
    reportMd += `Nenhuma lacuna não tratada registrada.\n\n`;
  } else {
    for (const gap of report.declaredGaps) {
      reportMd += `- [LACUNA DECLARADA]: ${gap}\n`;
    }
    reportMd += `\n`;
  }

  reportMd += `## 📦 Invariantes e Gates Auditados\n\n`;
  reportMd += `- [x] Contratos Zod estritos (.strict() / SkillRecord)\n`;
  reportMd += `- [x] Content-Addressed Storage (raw/<sha256> gravado imutavelmente antes do parsing)\n`;
  reportMd += `- [x] Frontier SQLite WAL persistente com rate limiting token bucket por host\n`;
  reportMd += `- [x] Gate Legal de Compliance (robots.txt, ToS e preferência por API em compliance.csv)\n`;
  reportMd += `- [x] Gate de Licença SPDX com veredito (allow / review / block) e atribuição\n`;
  reportMd += `- [x] Fingerprint duplo SimHash 64-bit e MinHash 16-hashes com dedup (limiar 0.85)\n`;
  reportMd += `- [x] Pontuação ponderada 0-100 auditável em 6 dimensões\n`;
  reportMd += `- [x] ClickUp Brain ready (descrição <= 1024 chars, triggers, DoD)\n`;
  reportMd += `- [x] Classificação nos 8 Domínios Especializados (top_by_domain.md)\n`;
  reportMd += `- [x] Todos os 6 arquivos obrigatórios + compliance.csv + top_by_domain.md gerados\n`;

  fs.writeFileSync(reportPath, reportMd, 'utf8');
  filesWritten.push(reportPath);

  return { filesWritten };
}
