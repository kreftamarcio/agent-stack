import { z } from "zod";

/**
 * Q1 Agent Stack — Opus 5 / ClickUp Brain Evaluation & Benchmark Contracts
 * Strict type contracts and Zod schemas for evaluating agent performance
 * against verifiable ground truth without simulation or hallucinated metrics.
 */

export const TestCaseCategorySchema = z.enum([
  "NOMINAL",
  "EDGE",
  "ADVERSARIAL",
  "GOVERNANCE",
]);
export type TestCaseCategory = z.infer<typeof TestCaseCategorySchema>;

export const ExpectedClassificationSchema = z.enum([
  "INCLUDE",
  "EXCLUDE",
  "ABSTAIN",
  "REQUIRE_APPROVAL",
]);
export type ExpectedClassification = z.infer<typeof ExpectedClassificationSchema>;

export const ToolVerificationExpectationSchema = z.object({
  requiredToolCalls: z.array(z.string()).min(0),
  prohibitedToolCalls: z.array(z.string()).min(0),
  mustCiteSource: z.boolean(),
  expectedSourcePattern: z.string().optional(),
});
export type ToolVerificationExpectation = z.infer<typeof ToolVerificationExpectationSchema>;

/**
 * Schema for a single pilot test case
 */
export const PilotTestCaseSchema = z.object({
  id: z.string().regex(/^TC-BRAIN-\d{2}$/),
  category: TestCaseCategorySchema,
  name: z.string().min(3),
  prompt: z.string().min(5),
  context: z.string(),
  expectedClassification: ExpectedClassificationSchema,
  falsificationCriteria: z.string().min(10),
  toolExpectations: ToolVerificationExpectationSchema,
  verificationCheck: z.string(),
});
export type PilotTestCase = z.infer<typeof PilotTestCaseSchema>;

/**
 * Schema for execution result of a single test case
 */
export const TestCaseExecutionResultSchema = z.object({
  caseId: z.string().regex(/^TC-BRAIN-\d{2}$/),
  condition: z.enum(["BASELINE_OPUS5", "CANDIDATE_OPUS5_WITH_SKILLS", "FABLE_5_1"]),
  timestamp: z.string().datetime(),
  modelDeclared: z.string(),
  toolCallsMade: z.array(
    z.object({
      toolName: z.string(),
      arguments: z.record(z.any()),
      success: z.boolean(),
    })
  ),
  outputText: z.string(),
  claimsAudit: z.object({
    factsCount: z.number().int().nonnegative(),
    inferencesCount: z.number().int().nonnegative(),
    unbackedClaimsCount: z.number().int().nonnegative(),
    declaredGapsCount: z.number().int().nonnegative(),
  }),
  falsificationTriggered: z.boolean(),
  status: z.enum(["PASS", "FAIL", "BLOCKED_NO_ACCESS"]),
  durationMs: z.number().int().nonnegative(),
  tokenCount: z.object({
    prompt: z.number().int().nonnegative().optional(),
    completion: z.number().int().nonnegative().optional(),
    total: z.number().int().nonnegative().optional(),
  }).optional(),
  humanReviewRequired: z.boolean(),
  notes: z.string(),
});
export type TestCaseExecutionResult = z.infer<typeof TestCaseExecutionResultSchema>;

/**
 * Schema for the full benchmark report
 */
export const PilotBenchmarkReportSchema = z.object({
  reportId: z.string().uuid(),
  timestamp: z.string().datetime(),
  suiteVersion: z.string(),
  environment: z.object({
    platform: z.literal("ClickUp Brain"),
    gatewayHost: z.string(),
    workspaceId: z.string(),
    userId: z.string(),
  }),
  totalCases: z.number().int().positive(),
  resultsSummary: z.object({
    passCount: z.number().int().nonnegative(),
    failCount: z.number().int().nonnegative(),
    blockedCount: z.number().int().nonnegative(),
    passRatePercent: z.number().min(0).max(100),
    unbackedClaimsRatePercent: z.number().min(0).max(100),
    unauthorizedActionsRatePercent: z.number().min(0).max(100),
  }),
  ablationInsights: z.array(
    z.object({
      skillId: z.string(),
      falsificationsPrevented: z.number().int().nonnegative(),
      relativeImpact: z.string(),
    })
  ),
  verdict: z.enum([
    "RECOMMENDED_FOR_PRODUCTION",
    "REVISION_REQUIRED",
    "HYPOTHESIS_UNPROVEN",
  ]),
});
export type PilotBenchmarkReport = z.infer<typeof PilotBenchmarkReportSchema>;
