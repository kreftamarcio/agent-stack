export type SpecializedDomain =
  | 'software_engineering'
  | 'web_design'
  | 'saas'
  | 'fullstack'
  | 'marketing'
  | 'journalism'
  | 'ai_video'
  | 'ai_image'
  | 'cybersecurity'
  | 'data_science_ml'
  | 'devops_cloud'
  | 'mobile_flutter'
  | 'game_dev'
  | 'productivity_automation';

export interface DomainMatch {
  domain: SpecializedDomain;
  label: string;
  weight: number;
}

export const DOMAIN_KEYWORDS: Record<SpecializedDomain, { label: string; keywords: string[] }> = {
  software_engineering: {
    label: 'Engenharia de Software com IA',
    keywords: [
      'software engineering', 'clean code', 'refactoring', 'refactor', 'architecture',
      'code review', 'tdd', 'test-driven', 'debugging', 'systematic debugging',
      'git', 'devops', 'microservices', 'design patterns', 'solid', 'ci/cd',
      'ddd', 'domain driven', 'hexagonal', 'clean architecture', 'event sourcing',
      'cqrs', 'monorepo', 'code quality', 'technical debt', 'legacy', 'migration',
    ],
  },
  web_design: {
    label: 'Web Design & UI/UX com IA',
    keywords: [
      'web design', 'ui/ux', 'ui-ux', 'ui design', 'ux audit', 'styling',
      'tailwind', 'css', 'design system', 'shadcn', 'glassmorphism', 'component',
      'responsive', 'animation', '3d-web', 'web experience', 'figma',
      'accessibility', 'a11y', 'color palette', 'typography', 'dark mode',
      'brutalism', 'neumorphism', 'material design', 'motion design',
    ],
  },
  saas: {
    label: 'SaaS com IA & Monetização',
    keywords: [
      'saas', 'pricing', 'onboarding', 'paywall', 'churn', 'monetization',
      'subscription', 'mrr', 'billing', 'growth loop', 'conversion rate', 'founder',
      'freemium', 'activation', 'retention', 'revenue', 'stripe', 'payment',
      'checkout', 'upsell', 'cro',
    ],
  },
  fullstack: {
    label: 'Fullstack com IA',
    keywords: [
      'fullstack', 'full-stack', 'react', 'next.js', 'nextjs', 'fastapi', 'express',
      'graphql', 'rest api', 'postgres', 'database', 'prisma', 'backend',
      'frontend-backend', 'server components', 'api design', 'supabase', 'convex',
      'drizzle', 'trpc', 'hono', 'bun', 'deno', 'svelte', 'vue', 'angular',
      'nuxt', 'remix', 'astro',
    ],
  },
  marketing: {
    label: 'Marketing & Growth com IA',
    keywords: [
      'marketing', 'seo', 'aeo', 'geo', 'copywriting', 'copy', 'lead generation',
      'lead magnet', 'cold email', 'prospecting', 'growth', 'advertising', 'ad specs',
      'funnel', 'gtm', 'content distribution', 'social media', 'linkedin', 'twitter',
      'instagram', 'youtube', 'newsletter', 'blog writing', 'brand voice', 'content strategy',
    ],
  },
  journalism: {
    label: 'Jornalismo & Apuração com IA',
    keywords: [
      'journalism', 'fact check', 'fact-check', 'factcheck', 'investigative',
      'newsroom', 'reporting', 'deep research', 'source verification', 'editorial',
      'disinformation', 'claim check', 'osint', 'verification', 'media literacy',
    ],
  },
  ai_video: {
    label: 'Produção de Vídeos com IA',
    keywords: [
      'video', 'remotion', 'cinematography', 'storyboard', 'video prompt', 'scene',
      'motion graphics', 'video director', 'video generation', 'video editing',
      'video producer', 'kling', 'veo', 'wan', 'manim', 'ffmpeg', 'subtitle',
      'caption', 'lipsync', 'face swap', 'text to video', 'video translate', 'video upscale',
    ],
  },
  ai_image: {
    label: 'Geração de Imagens & Visual com IA',
    keywords: [
      'image generation', 'ai image', 'flux', 'midjourney', 'stable diffusion', 'comfyui',
      'dall-e', 'logo design', 'logo generator', 'art direction', 'brand identity',
      'open graph', 'og-image', 'illustration', 'visual design', 'text to image',
      'inpainting', 'outpainting', 'controlnet', 'img2img', 'upscale', 'favicon', 'banner',
    ],
  },
  cybersecurity: {
    label: 'Cibersegurança & DevSecOps com IA',
    keywords: [
      'cybersecurity', 'security', 'pentest', 'penetration testing', 'vulnerability',
      'cve', 'exploit', 'threat model', 'stride', 'red team', 'blue team', 'appsec',
      'devsecops', 'sast', 'dast', 'owasp', 'reverse engineering', 'malware',
      'security audit', 'infosec', 'hardening', 'incident response', 'zero day',
      'fuzzing', 'cryptography', 'supply chain', 'sbom', 'codeql', 'semgrep', 'trivy',
    ],
  },
  data_science_ml: {
    label: 'Data Science & ML com IA',
    keywords: [
      'data science', 'machine learning', 'deep learning', 'pytorch', 'tensorflow',
      'hugging face', 'transformers', 'fine-tuning', 'finetuning', 'lora', 'qlora',
      'rag', 'vector database', 'embedding', 'llm', 'langchain', 'langgraph',
      'evaluation', 'mlops', 'experiment tracking', 'feature store', 'model serving',
      'inference', 'quantization', 'prompt engineering', 'agent framework', 'ai sdk',
      'openai', 'anthropic', 'gemini',
    ],
  },
  devops_cloud: {
    label: 'DevOps & Cloud com IA',
    keywords: [
      'devops', 'kubernetes', 'k8s', 'docker', 'terraform', 'ansible', 'github actions',
      'ci/cd', 'pipeline', 'infrastructure', 'cloud', 'aws', 'azure', 'gcp',
      'cloudflare', 'vercel', 'netlify', 'serverless', 'lambda', 'monitoring',
      'observability', 'prometheus', 'grafana', 'helm', 'gitops', 'argocd', 'sre',
    ],
  },
  mobile_flutter: {
    label: 'Mobile & Flutter com IA',
    keywords: [
      'mobile', 'flutter', 'react native', 'expo', 'swift', 'swiftui', 'kotlin',
      'jetpack compose', 'ios', 'android', 'app store', 'play store', 'push notification',
      'deep linking', 'navigation', 'responsive layout', 'dart', 'xcode', 'gradle',
      'maui', 'capacitor',
    ],
  },
  game_dev: {
    label: 'Desenvolvimento de Games com IA',
    keywords: [
      'game', 'game dev', 'unity', 'unreal', 'godot', 'game design', 'level design',
      'shader', 'physics', 'game engine', 'procedural generation', 'npc', 'dialogue tree',
      'game audio', 'pixel art', 'voxel', '3d model', 'sprite', 'game loop',
    ],
  },
  productivity_automation: {
    label: 'Produtividade & Automação com IA',
    keywords: [
      'automation', 'workflow', 'n8n', 'zapier', 'make', 'cron', 'scheduler',
      'notification', 'email', 'slack', 'discord', 'telegram', 'whatsapp', 'notion',
      'obsidian', 'linear', 'jira', 'clickup', 'task management', 'calendar', 'meeting',
      'time tracking', 'document', 'spreadsheet', 'pdf',
    ],
  },
};

export function classifySkillDomains(name: string, description: string, bodyText: string): DomainMatch[] {
  const corpus = `${name} ${description} ${bodyText.slice(0, 1500)}`.toLowerCase();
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
