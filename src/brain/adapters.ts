/**
 * Q1 BRAIN — SATELLITE PROJECT ADAPTERS
 * =====================================
 * Adaptadores de domínio para integração dos projetos satélites com o Cérebro Q1.
 */

import { z } from "zod";
import { BrainExecutionRequest } from "./contracts.js";

// 1. Q1 Clinic Adapter Schema
export const ClinicTriageInputSchema = z.object({
  patientId: z.string(),
  symptoms: z.array(z.string()),
  urgencyLevel: z.enum(["low", "medium", "high", "critical"]),
  preferredDoctorId: z.string().optional(),
});

export type ClinicTriageInput = z.infer<typeof ClinicTriageInputSchema>;

export class Q1ClinicAdapter {
  static createTriageRequest(input: ClinicTriageInput): BrainExecutionRequest {
    const validated = ClinicTriageInputSchema.parse(input);
    return {
      requestId: crypto.randomUUID(),
      projectId: "q1clinic-core",
      taskType: "clinical_patient_triage",
      inputPayload: validated as unknown as Record<string, unknown>,
      contextData: { domain: "healthcare", compliance: "HIPAA/LGPD" },
      priority: validated.urgencyLevel === "critical" ? "critical" : "high",
      maxAttempts: 3,
      timeoutMs: 15000,
      requireGrounding: true,
      timestamp: new Date().toISOString(),
    };
  }
}

// 2. Q1 Law Adapter Schema
export const LawDocumentReviewInputSchema = z.object({
  documentId: z.string(),
  contractType: z.enum(["nda", "saas_sla", "partnership", "labor"]),
  clauses: z.array(z.string()),
  jurisdiction: z.string().default("Brasil - LGPD / Código Civil"),
});

export type LawDocumentReviewInput = z.infer<typeof LawDocumentReviewInputSchema>;

export class Q1LawAdapter {
  static createReviewRequest(input: LawDocumentReviewInput): BrainExecutionRequest {
    const validated = LawDocumentReviewInputSchema.parse(input);
    return {
      requestId: crypto.randomUUID(),
      projectId: "q1law-core",
      taskType: "legal_document_compliance_audit",
      inputPayload: validated as unknown as Record<string, unknown>,
      contextData: { domain: "legal", jurisdiction: validated.jurisdiction },
      priority: "high",
      maxAttempts: 3,
      timeoutMs: 25000,
      requireGrounding: true,
      timestamp: new Date().toISOString(),
    };
  }
}

// 3. Q1 WhatsApp OS Adapter Schema
export const WhatsAppMessageInboundSchema = z.object({
  sessionId: z.string(),
  senderPhone: z.string(),
  rawMessage: z.string(),
  intentDetected: z.string().default("general_inquiry"),
});

export type WhatsAppMessageInbound = z.infer<typeof WhatsAppMessageInboundSchema>;

export class Q1WhatsAppOSAdapter {
  static createConversationRequest(input: WhatsAppMessageInbound): BrainExecutionRequest {
    const validated = WhatsAppMessageInboundSchema.parse(input);
    return {
      requestId: crypto.randomUUID(),
      projectId: "q1-whatsapp-os",
      taskType: "omnichannel_conversational_turn",
      inputPayload: validated as unknown as Record<string, unknown>,
      contextData: { channel: "whatsapp", botRuntime: "q1-os" },
      priority: "normal",
      maxAttempts: 2,
      timeoutMs: 10000,
      requireGrounding: true,
      timestamp: new Date().toISOString(),
    };
  }
}
