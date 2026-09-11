export type SpecializedDomain =
  | 'software_engineering'
  | 'web_design'
  | 'saas'
  | 'fullstack'
  | 'marketing'
  | 'journalism'
  | 'ai_video'
  | 'ai_image'
  | 'cybersecurity';

export interface DomainMatch {
  domain: SpecializedDomain;
  label: string;
  weight: number;
}

export const DOMAIN_KEYWORDS: Record<SpecializedDomain, { label: string; keywords: string[] }> = {
  software_engineering: {
    label: 'Engenharia de Software com IA',
    keywords: [
      'software engineering',
      'clean code',
      'refactoring',
      'refactor',
      'architecture',
      'code review',
      'tdd',
      'test-driven',
      'debugging',
      'systematic debugging',
      'git',
      'devops',
      'microservices',
      'design patterns',
      'solid',
      'ci/cd',
    ],
  },
  web_design: {
    label: 'Web Design & UI/UX com IA',
    keywords: [
      'web design',
      'ui/ux',
      'ui-ux',
      'ui design',
      'ux audit',
      'styling',
      'tailwind',
      'css',
      'design system',
      'shadcn',
      'glassmorphism',
      'component',
      'responsive',
      'animation',
      '3d-web',
      'web experience',
      'figma',
    ],
  },
  saas: {
    label: 'SaaS com IA & Monetização',
    keywords: [
      'saas',
      'pricing',
      'onboarding',
      'paywall',
      'churn',
      'monetization',
      'subscription',
      'mrr',
      'billing',
      'growth loop',
      'conversion rate',
      'founder',
      'freemium',
      'activation',
    ],
  },
  fullstack: {
    label: 'Fullstack com IA',
    keywords: [
      'fullstack',
      'full-stack',
      'react',
      'next.js',
      'nextjs',
      'fastapi',
      'express',
      'graphql',
      'rest api',
      'postgres',
      'database',
      'prisma',
      'backend',
      'frontend-backend',
      'server components',
      'api design',
    ],
  },
  marketing: {
    label: 'Marketing & Growth com IA',
    keywords: [
      'marketing',
      'seo',
      'aeo',
      'geo',
      'copywriting',
      'copy',
      'lead generation',
      'lead magnet',
      'cold email',
      'prospecting',
      'growth',
      'advertising',
      'ad specs',
      'funnel',
      'gtm',
      'content distribution',
    ],
  },
  journalism: {
    label: 'Jornalismo & Apuração com IA',
    keywords: [
      'journalism',
      'fact check',
      'fact-check',
      'factcheck',
      'investigative',
      'newsroom',
      'reporting',
      'deep research',
      'source verification',
      'editorial',
      'disinformation',
      'claim check',
    ],
  },
  ai_video: {
    label: 'Produção de Vídeos com IA',
    keywords: [
      'video',
      'remotion',
      'cinematography',
      'storyboard',
      'video prompt',
      'scene',
      'motion graphics',
      'video director',
      'video generation',
      'video editing',
      'video producer',
      'kling',
      'veo',
      'wan',
      'manim',
    ],
  },
  ai_image: {
    label: 'Geração de Imagens & Visual com IA',
    keywords: [
      'image generation',
      'ai image',
      'flux',
      'midjourney',
      'stable diffusion',
      'comfyui',
      'dall-e',
      'logo design',
      'logo generator',
      'art direction',
      'brand identity',
      'open graph',
      'og-image',
      'illustration',
      'visual design',
    ],
  },
  cybersecurity: {
    label: 'Cibersegurança & DevSecOps com IA',
    keywords: [
      'cybersecurity',
      'security',
      'pentest',
      'penetration testing',
      'vulnerability',
      'cve',
      'exploit',
      'threat model',
      'stride',
      'red team',
      'blue team',
      'appsec',
      'devsecops',
      'sast',
      'dast',
      'owasp',
      'reverse engineering',
      'malware',
      'security audit',
      'infosec',
      'hardening',
      'incident response',
      'zero day',
      'fuzzing',
      'cryptography',
    ],
  },
};

export function classifySkillDomains(name: string, description: string, bodyText: string): DomainMatch[] {
  const corpus = `${name} ${description} ${bodyText.slice(0, 1000)}`.toLowerCase();
  const matches: DomainMatch[] = [];

  for (const [domainKey, config] of Object.entries(DOMAIN_KEYWORDS)) {
    const domain = domainKey as SpecializedDomain;
    let weight = 0;

    for (const kw of config.keywords) {
      if (corpus.includes(kw)) {
        weight += 1;
      }
    }

    if (weight > 0) {
      matches.push({
        domain,
        label: config.label,
        weight,
      });
    }
  }

  // Sort descending by keyword matching weight
  return matches.sort((a, b) => b.weight - a.weight);
}
