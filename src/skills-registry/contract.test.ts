import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import {
  SkillManifestSchema,
  SkillRegistrySchema,
  parseSkillRegistry,
} from "./contract.js";

const validManifest = {
  id: "preflight-de-seguranca",
  name: "Preflight de Seguranca",
  domain: "security",
  path: "skills/preflight-de-seguranca/SKILL.md",
  status: "unverified",
  guardrails: {
    maxAttempts: 3,
    timeoutMs: 120_000,
    evidenceRequired: true,
    humanApprovalForWrites: true,
  },
  validation: {
    adversarialCases: 0,
    passedCases: 0,
    lastRun: null,
  },
  modules: [],
};

describe("SkillManifestSchema", () => {
  it("accepts a valid manifest", () => {
    const parsed = SkillManifestSchema.parse(validManifest);
    assert.equal(parsed.id, "preflight-de-seguranca");
    assert.equal(parsed.guardrails.maxAttempts, 3);
  });

  it("rejects ids outside the kebab-case contract", () => {
    assert.throws(() =>
      SkillManifestSchema.parse({ ...validManifest, id: "Invalid_ID" }),
    );
  });

  it("rejects maxAttempts above the hard cap of 3", () => {
    assert.throws(() =>
      SkillManifestSchema.parse({
        ...validManifest,
        guardrails: { ...validManifest.guardrails, maxAttempts: 4 },
      }),
    );
  });

  it("rejects evidenceRequired set to false", () => {
    assert.throws(() =>
      SkillManifestSchema.parse({
        ...validManifest,
        guardrails: { ...validManifest.guardrails, evidenceRequired: false },
      }),
    );
  });

  it("rejects unknown fields (strict contract)", () => {
    assert.throws(() =>
      SkillManifestSchema.parse({ ...validManifest, injectedField: true }),
    );
  });

  it("rejects passedCases greater than adversarialCases", () => {
    assert.throws(() =>
      SkillManifestSchema.parse({
        ...validManifest,
        validation: { adversarialCases: 2, passedCases: 3, lastRun: null },
      }),
    );
  });

  it("rejects 'validated' status without a full adversarial pass", () => {
    assert.throws(() =>
      SkillManifestSchema.parse({ ...validManifest, status: "validated" }),
    );
  });

  it("accepts 'validated' status only with a full pass, behaviorProven and lastRun", () => {
    const parsed = SkillManifestSchema.parse({
      ...validManifest,
      status: "validated",
      validation: {
        adversarialCases: 5,
        passedCases: 5,
        notExecutedCases: 0,
        pendingBehaviorChecks: [],
        behaviorProven: true,
        lastRun: "2026-09-06T00:00:00Z",
      },
    });
    assert.equal(parsed.status, "validated");
  });

  it("rejects 'validated' when behaviorProven is not explicitly true (anti circular approval)", () => {
    assert.throws(() =>
      SkillManifestSchema.parse({
        ...validManifest,
        status: "validated",
        validation: {
          adversarialCases: 5,
          passedCases: 5,
          lastRun: "2026-09-06T00:00:00Z",
        },
      }),
    );
  });

  it("rejects 'validated' with pending behavior checks", () => {
    assert.throws(() =>
      SkillManifestSchema.parse({
        ...validManifest,
        status: "validated",
        validation: {
          adversarialCases: 5,
          passedCases: 5,
          behaviorProven: true,
          pendingBehaviorChecks: ["real-run"],
          lastRun: "2026-09-06T00:00:00Z",
        },
      }),
    );
  });
});

const provenManifest = {
  ...validManifest,
  status: "validated",
  validation: {
    adversarialCases: 5,
    passedCases: 5,
    notExecutedCases: 0,
    pendingBehaviorChecks: [],
    behaviorProven: true,
    lastRun: "2026-09-06T00:00:00.000Z",
  },
};

describe("SkillRegistrySchema — proveniencia da evidencia", () => {
  it("rejects a lastRun later than the registry generatedAt", () => {
    assert.throws(() =>
      SkillRegistrySchema.parse({
        version: "1.0.0",
        generatedAt: "2026-09-06T01:00:00.000Z",
        skills: [
          {
            ...provenManifest,
            validation: { ...provenManifest.validation, lastRun: "2026-09-06T15:00:00.000Z" },
          },
        ],
      }),
    );
  });

  it("rejects validated skills batch-stamped with a single identical lastRun", () => {
    const stamp = "2026-09-06T00:00:00.000Z";
    assert.throws(() =>
      SkillRegistrySchema.parse({
        version: "1.0.0",
        generatedAt: "2026-09-06T12:00:00.000Z",
        skills: ["alpha-skill", "beta-skill", "gamma-skill"].map((id) => ({
          ...provenManifest,
          id,
          validation: { ...provenManifest.validation, lastRun: stamp },
        })),
      }),
    );
  });

  it("accepts validated skills with distinct lastRun timestamps", () => {
    const parsed = SkillRegistrySchema.parse({
      version: "1.0.0",
      generatedAt: "2026-09-06T12:00:00.000Z",
      skills: [
        { ...provenManifest, id: "alpha-skill", validation: { ...provenManifest.validation, lastRun: "2026-09-06T00:00:01.000Z" } },
        { ...provenManifest, id: "beta-skill", validation: { ...provenManifest.validation, lastRun: "2026-09-06T00:00:02.000Z" } },
        { ...provenManifest, id: "gamma-skill", validation: { ...provenManifest.validation, lastRun: "2026-09-06T00:00:03.000Z" } },
      ],
    });
    assert.equal(parsed.skills.length, 3);
  });
});

describe("SkillRegistrySchema", () => {
  it("rejects duplicate skill ids", () => {
    assert.throws(() =>
      SkillRegistrySchema.parse({
        version: "1.0.0",
        generatedAt: "2026-09-06T00:00:00Z",
        skills: [validManifest, validManifest],
      }),
    );
  });

  it("parses the committed skills/registry.json with unique ids", () => {
    const candidatePath = join(process.cwd(), "skills", "registry.json");
    const fallbackPath = join(process.cwd(), ".agents", "skills", "registry.json");
    const registryPath = existsSync(candidatePath) ? candidatePath : fallbackPath;
    const raw = readFileSync(registryPath, "utf8");
    const registry = parseSkillRegistry(JSON.parse(raw));
    assert.ok(registry.skills.length >= 32, "Registry should have at least 32 skills");
    const ids = registry.skills.map((skill) => skill.id);
    assert.equal(new Set(ids).size, ids.length);
  });
});
