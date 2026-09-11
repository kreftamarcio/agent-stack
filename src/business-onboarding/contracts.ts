import { z } from "zod";

/**
 * 🏢 BUSINESS ONBOARDING & COMPLIANCE CONTRACTS — Q1 AGENT STACK
 * ===============================================================
 * Contratos estritos Zod para cadastro, conformidade regulatória (VISA/ANVISA/CDC),
 * auditoria NAP e submissão ao Google Meu Negócio (Google Business Profile).
 */

export const BrazilianUFSchema = z.enum([
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO",
]);
export type BrazilianUF = z.infer<typeof BrazilianUFSchema>;

export const ServiceItemSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(2),
    category: z.enum(["desentupimento", "limpa-fossa", "hidrojato", "dedetizacao", "saneamento", "reparos"]),
    requiresSanitaryLicense: z.boolean().default(false),
    emergency24h: z.boolean().default(true),
    priceEstimate: z.string().optional(),
    description: z.string().min(10),
  })
  .strict();
export type ServiceItem = z.infer<typeof ServiceItemSchema>;

export const BusinessAddressSchema = z
  .object({
    street: z.string().min(3),
    number: z.string().min(1),
    complement: z.string().optional(),
    neighborhood: z.string().min(2),
    city: z.string().min(2),
    state: BrazilianUFSchema,
    postalCode: z.string().regex(/^\d{5}-?\d{3}$/, "CEP deve estar no formato 00000-000 ou 00000000"),
    country: z.literal("Brasil").default("Brasil"),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  })
  .strict();
export type BusinessAddress = z.infer<typeof BusinessAddressSchema>;

export const BusinessProfileInputSchema = z
  .object({
    businessName: z.string().min(3),
    legalName: z.string().min(3).optional(),
    cnpj: z.string().regex(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/, "CNPJ inválido").optional(),
    primaryPhone: z.string().min(10).regex(/^\+?55\s?\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/, "Telefone deve conter DDD e número válido"),
    secondaryPhone: z.string().optional(),
    website: z.string().url(),
    primaryCategory: z.string().min(3),
    secondaryCategories: z.array(z.string()).min(1),
    address: BusinessAddressSchema,
    serviceRadiusKm: z.number().positive().max(100).default(25),
    serviceCities: z.array(z.string().min(2)).min(1),
    hours24x7: z.boolean().default(true),
    services: z.array(ServiceItemSchema).min(1),
    hasSanitaryLicense: z.boolean().default(false),
    technicalResponsibleName: z.string().optional(),
    technicalResponsibleRegistry: z.string().optional(),
    googleSearchConsoleVerified: z.boolean().default(false),
  })
  .strict();
export type BusinessProfileInput = z.infer<typeof BusinessProfileInputSchema>;

export const RegulatoryGateEvaluationSchema = z
  .object({
    passed: z.boolean(),
    gateName: z.string(),
    status: z.enum(["CLEAR", "CONDITION_APPLIED", "BLOCK"]),
    details: z.string(),
    requiredMitigations: z.array(z.string()),
  })
  .strict();
export type RegulatoryGateEvaluation = z.infer<typeof RegulatoryGateEvaluationSchema>;

export const LocalSeoOptimizationSchema = z
  .object({
    napFingerprint: z.string().length(64),
    targetKeywords: z.array(z.string()).min(3),
    googleCategoryIds: z.array(z.string()).min(1),
    schemaJsonLd: z.record(z.unknown()),
    robotsComplianceVerified: z.boolean(),
  })
  .strict();
export type LocalSeoOptimization = z.infer<typeof LocalSeoOptimizationSchema>;

export const GoogleSubmissionPayloadSchema = z
  .object({
    storeCode: z.string(),
    businessName: z.string(),
    primaryCategory: z.string(),
    additionalCategories: z.array(z.string()),
    address: BusinessAddressSchema,
    regularHours: z.object({
      periods: z.array(
        z.object({
          openDay: z.string(),
          openTime: z.string(),
          closeDay: z.string(),
          closeTime: z.string(),
        })
      ),
    }),
    phoneNumbers: z.object({
      primaryPhone: z.string(),
      additionalPhones: z.array(z.string()).default([]),
    }),
    websiteUri: z.string().url(),
    serviceArea: z.object({
      places: z.array(z.string()),
      radiusKm: z.number(),
    }),
    labels: z.array(z.string()),
    verificationMethodTarget: z.enum(["SMS", "PHONE_CALL", "VIDEO_RECORDING", "EMAIL", "SEARCH_CONSOLE_INSTANT"]),
  })
  .strict();
export type GoogleSubmissionPayload = z.infer<typeof GoogleSubmissionPayloadSchema>;

export const OnboardingApprovalVerdictSchema = z.enum(["APPROVED", "APPROVED_WITH_CONDITIONS", "BLOCKED"]);
export type OnboardingApprovalVerdict = z.infer<typeof OnboardingApprovalVerdictSchema>;

export const OnboardingAuditReportSchema = z
  .object({
    submissionId: z.string().uuid(),
    businessName: z.string(),
    timestamp: z.string().datetime(),
    verdict: OnboardingApprovalVerdictSchema,
    confidence: z.enum(["comprovado", "forte-evidência", "plausível", "especulativo"]),
    gatesEvaluated: z.array(RegulatoryGateEvaluationSchema),
    localSeo: LocalSeoOptimizationSchema,
    googlePayload: GoogleSubmissionPayloadSchema,
    conditions: z.array(z.string()),
    auditTraceHash: z.string().length(64),
  })
  .strict();
export type OnboardingAuditReport = z.infer<typeof OnboardingAuditReportSchema>;
