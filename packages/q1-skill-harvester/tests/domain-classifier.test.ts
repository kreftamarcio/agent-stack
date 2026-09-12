import { describe, it, expect } from 'vitest';
import { classifySkillDomains } from '../src/domain-classifier.js';

describe('DomainClassifier', () => {
  it('classifies software engineering skill accurately', () => {
    const name = 'code-refactor-expert';
    const description = 'Clean code and systematic debugging with TDD and solid design patterns';
    const body = 'Refactoring complex legacy codebases, running unit tests and enforcing clean code architecture.';
    const matches = classifySkillDomains(name, description, body);

    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].domain).toBe('software_engineering');
    expect(matches[0].weight).toBeGreaterThan(2);
  });

  it('classifies web design and UI/UX skill accurately', () => {
    const name = 'tailwind-shadcn-designer';
    const description = 'Modern web design with Tailwind CSS, shadcn components and responsive glassmorphism';
    const body = 'UI/UX design system creation with smooth animations and responsive web design layout.';
    const matches = classifySkillDomains(name, description, body);

    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].domain).toBe('web_design');
  });

  it('classifies saas monetization skill accurately', () => {
    const name = 'saas-pricing-growth';
    const description = 'SaaS pricing optimization, onboarding conversion rate and paywall monetization strategies';
    const body = 'Increase MRR, reduce churn, and design freemium to subscription growth loops for founders.';
    const matches = classifySkillDomains(name, description, body);

    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].domain).toBe('saas');
  });

  it('classifies ai video production skill accurately', () => {
    const name = 'remotion-video-producer';
    const description = 'AI video generation and cinematography using Remotion, Kling and motion graphics';
    const body = 'Automated scene generation, video prompt directing and video editing pipelines.';
    const matches = classifySkillDomains(name, description, body);

    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].domain).toBe('ai_video');
  });

  it('classifies ai image generation skill accurately', () => {
    const name = 'flux-midjourney-artist';
    const description = 'Image generation with FLUX, Midjourney, ComfyUI and brand identity art direction';
    const body = 'Generate logo design, visual design assets and open graph illustrations with AI.';
    const matches = classifySkillDomains(name, description, body);

    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].domain).toBe('ai_image');
  });

  it('classifies journalism and fact-checking skill accurately', () => {
    const name = 'fact-checking-investigator';
    const description = 'Journalism investigative reporting with source verification and newsroom claim check';
    const body = 'Deep research and fact-check verification for disinformation containment.';
    const matches = classifySkillDomains(name, description, body);

    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].domain).toBe('journalism');
  });

  it('classifies cybersecurity and devsecops skill accurately', () => {
    const name = 'stride-threat-modeler';
    const description = 'Cybersecurity threat model and penetration testing with OWASP and SAST analysis';
    const body = 'Detect vulnerabilities, CVE assessment, devsecops pipeline and reverse engineering defense.';
    const matches = classifySkillDomains(name, description, body);

    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].domain).toBe('cybersecurity');
    expect(matches[0].weight).toBeGreaterThan(2);
  });
});
