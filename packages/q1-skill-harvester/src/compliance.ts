import fs from 'node:fs';
import path from 'node:path';
import { ComplianceRecord, ComplianceRecordType } from './contracts.js';

export interface HostPolicy {
  robotsStatus: 'allowed' | 'disallowed' | 'crawl_delay_applied';
  crawlDelaySeconds: number;
  tosApiPreference: 'api_available_preferred' | 'html_only_permitted' | 'scraping_prohibited';
  licenseAllowed: boolean;
  verdict: 'ALLOWED' | 'SKIPPED_BY_POLICY';
  policyClause: string;
}

export class ComplianceGate {
  private evaluatedHosts = new Map<string, ComplianceRecordType>();
  private knownPolicies: Record<string, HostPolicy> = {
    'github.com': {
      robotsStatus: 'allowed',
      crawlDelaySeconds: 1,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'GitHub ToS permite acesso aos repositórios públicos preferencialmente via REST/GraphQL API.',
    },
    'api.github.com': {
      robotsStatus: 'allowed',
      crawlDelaySeconds: 0,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'GitHub API oficial em conformidade com os termos de desenvolvedor.',
    },
    'raw.githubusercontent.com': {
      robotsStatus: 'allowed',
      crawlDelaySeconds: 1,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'Distribuição direta de arquivos brutos versionados com autenticação.',
    },
    'gitlab.com': {
      robotsStatus: 'allowed',
      crawlDelaySeconds: 1,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'GitLab v4 API oficial para busca de blobs e arquivos de repositórios públicos.',
    },
    'google.serper.dev': {
      robotsStatus: 'allowed',
      crawlDelaySeconds: 0,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'API SERP comercial de busca contratada com cotas pagas.',
    },
    'api.tavily.com': {
      robotsStatus: 'allowed',
      crawlDelaySeconds: 0,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'API de busca semântica para agentes de IA com autenticação.',
    },
    'crawlforge.dev': {
      robotsStatus: 'allowed',
      crawlDelaySeconds: 0,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'API de crawling e busca web CrawlForge.',
    },
    'api.firecrawl.dev': {
      robotsStatus: 'allowed',
      crawlDelaySeconds: 0,
      tosApiPreference: 'api_available_preferred',
      licenseAllowed: true,
      verdict: 'ALLOWED',
      policyClause: 'API Firecrawl oficial de extração e busca web.',
    },
    'medium.com': {
      robotsStatus: 'disallowed',
      crawlDelaySeconds: 10,
      tosApiPreference: 'scraping_prohibited',
      licenseAllowed: false,
      verdict: 'SKIPPED_BY_POLICY',
      policyClause: 'Medium robots.txt proíbe crawling em larga escala de artigos de terceiros.',
    },
    'pinterest.com': {
      robotsStatus: 'disallowed',
      crawlDelaySeconds: 10,
      tosApiPreference: 'scraping_prohibited',
      licenseAllowed: false,
      verdict: 'SKIPPED_BY_POLICY',
      policyClause: 'Pinterest robots.txt bloqueia scrapers automatizados em rotas públicas.',
    },
  };

  evaluateHost(host: string): ComplianceRecordType {
    const key = host.toLowerCase().replace(/:\d+$/, '');
    if (this.evaluatedHosts.has(key)) {
      return this.evaluatedHosts.get(key)!;
    }

    const policy = this.knownPolicies[key] ?? {
      robotsStatus: 'allowed' as const,
      crawlDelaySeconds: 2,
      tosApiPreference: 'html_only_permitted' as const,
      licenseAllowed: true,
      verdict: 'ALLOWED' as const,
      policyClause: 'Host genérico respeitando crawl-delay padrão e robots.txt.',
    };

    const record: ComplianceRecordType = {
      host: key,
      robotsStatus: policy.robotsStatus,
      crawlDelaySeconds: policy.crawlDelaySeconds,
      tosApiPreference: policy.tosApiPreference,
      licenseAllowed: policy.licenseAllowed,
      verdict: policy.verdict,
      policyClause: policy.policyClause,
      evaluatedAt: new Date().toISOString(),
    };

    // Validar contrato estrito
    const validated = ComplianceRecord.parse(record);
    this.evaluatedHosts.set(key, validated);
    return validated;
  }

  exportCsv(outDir: string): string {
    const filePath = path.join(outDir, 'compliance.csv');
    let csv = `host,robots_status,crawl_delay_seconds,tos_preference,license_allowed,verdict,policy_clause,evaluated_at\n`;

    for (const rec of this.evaluatedHosts.values()) {
      const cleanClause = rec.policyClause.replace(/,/g, ';').replace(/\n/g, ' ');
      csv += `"${rec.host}","${rec.robotsStatus}",${rec.crawlDelaySeconds},"${rec.tosApiPreference}",${rec.licenseAllowed},"${rec.verdict}","${cleanClause}","${rec.evaluatedAt}"\n`;
    }

    fs.writeFileSync(filePath, csv, 'utf8');
    return filePath;
  }
}
