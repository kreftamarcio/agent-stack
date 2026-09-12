import { describe, it } from "node:test";
import assert from "node:assert";
import {
  HabilidadeMaeGateway,
  ResolvedSkillSchema,
  SkillRoutePlanSchema,
  RepoAuthVerificationSchema,
} from "./habilidade-mae-gateway.js";

describe("👑 Habilidade Mãe Gateway — Resolução Dinâmica e Governança Canônica", () => {
  const gateway = new HabilidadeMaeGateway();

  it("deve carregar o catálogo de skills do repositório canônico ski com sucesso", () => {
    const total = gateway.getTotalSkillsCount();
    assert.strictEqual(total > 5000, true, `Esperado > 5000 skills, obteve ${total}`);
  });

  it("deve resolver a própria habilidade-mae com schema estrito Zod", () => {
    const skill = gateway.resolveSkill("habilidade-mae");
    assert.notStrictEqual(skill, null);
    const parsed = ResolvedSkillSchema.safeParse(skill);
    assert.strictEqual(parsed.success, true);
    assert.strictEqual(skill?.id, "habilidade-mae");
    assert.strictEqual(skill?.guardrails.maxAttempts <= 3, true);
    assert.strictEqual(skill?.guardrails.evidenceRequired, true);
    assert.strictEqual(skill?.hasContent, true);
  });

  it("deve retornar null para skills inexistentes sem quebrar o motor", () => {
    const skill = gateway.resolveSkill("skill-inexistente-xyz-12345");
    assert.strictEqual(skill, null);
  });

  it("deve rotear intenção de tarefas/clickup sem poluição para clickup-brain-dev-suite e habilidade-mae", () => {
    const plan = gateway.routeIntent("preciso analisar as tarefas do sprint no clickup");
    const parsed = SkillRoutePlanSchema.safeParse(plan);
    assert.strictEqual(parsed.success, true);
    assert.strictEqual(plan.matchedDomain, "agents");
    assert.strictEqual(plan.primarySkills.includes("clickup-brain-dev-suite"), true);
    assert.strictEqual(plan.primarySkills.includes("habilidade-mae"), true);
    assert.strictEqual(plan.guardrailInvariants.some((g) => g.includes("Zero poluição no ClickUp")), true);
  });

  it("deve rotear intenção de segurança para agent-supply-chain-security e preflight-de-seguranca", () => {
    const plan = gateway.routeIntent("fazer auditoria de segurança contra vulnerabilidades");
    assert.strictEqual(plan.matchedDomain, "security");
    assert.strictEqual(plan.primarySkills.includes("agent-supply-chain-security"), true);
    assert.strictEqual(plan.primarySkills.includes("preflight-de-seguranca"), true);
  });

  it("deve rotear intenção de scraping/crawler para q1-automation-scraping-etl", () => {
    const plan = gateway.routeIntent("quero fazer um scrape de notícias de portais");
    assert.strictEqual(plan.matchedDomain, "scrapers-etl");
    assert.strictEqual(plan.primarySkills.includes("q1-automation-scraping-etl"), true);
  });

  it("deve sumarizar domínios com contagens sem inchar o contexto do Brains", () => {
    const summaries = gateway.listDomainSummaries();
    assert.strictEqual(summaries.length >= 5, true);
    for (const dom of summaries) {
      assert.strictEqual(dom.skillCount >= 0, true);
      assert.strictEqual(dom.sampleSkills.length <= 5, true);
    }
  });

  it("deve verificar a autenticação 100% do repositório canônico kreftamarcio/q1-agent-stack", () => {
    const auth = gateway.verifyRepoAuthentication();
    const parsed = RepoAuthVerificationSchema.safeParse(auth);
    assert.strictEqual(parsed.success, true);
    assert.strictEqual(auth.canonicalRepo, "kreftamarcio/q1-agent-stack");
    assert.strictEqual(auth.authenticated, true);
    assert.strictEqual(auth.branch, "main");
    assert.strictEqual(auth.clickupPollutionPrevented, true);
    assert.strictEqual(auth.brainsContextProtected, true);
  });
});
