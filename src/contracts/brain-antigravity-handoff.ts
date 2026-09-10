import { z } from "zod";

/**
 * 🏛️ CONTRATO DE HANDOFF ENTRE IA DO BRAIN (CLAUDE OPUS 5) E GEMINI ANTIGRAVITY
 * Governança Q1: Contratos estritos Zod (.strict()), fail-closed,
 * critérios de aceite falsificáveis e verificação factual obrigatória.
 */

export const BrainToAntigravitySpecSchema = z
  .object({
    taskId: z.string().min(1, "taskId é obrigatório"),
    spec: z.string().min(10, "A especificação deve ser detalhada e falsificável"),
    acceptanceCriteria: z.array(z.string().min(5)).nonempty("Pelo menos um critério de aceite falsificável é exigido"),
    invariants: z.array(z.string().min(5)).nonempty("Pelo menos um invariante formal de sistema é exigido"),
    redTestTarget: z.string().min(5, "O teste RED a ser escrito/executado é obrigatório"),
    rollbackPlan: z.string().min(5, "Plano de rollback explícito é obrigatório"),
  })
  .strict();

export type BrainToAntigravitySpec = z.infer<typeof BrainToAntigravitySpecSchema>;

export const AntigravityToBrainReportSchema = z
  .object({
    taskId: z.string().min(1),
    commandExecuted: z.string().min(1, "O comando real do runner é obrigatório"),
    exitCode: z.literal(0, {
      errorMap: () => ({ message: "O exitCode deve ser estritamente 0 para aceite" }),
    }),
    testPassed: z.string().min(1, "O identificador do teste aprovado é obrigatório"),
    commitSha: z.string().regex(/^[0-9a-f]{7,40}$/i, "commitSha deve ser um hash git válido (7 a 40 caracteres)"),
    status: z.enum(["COMPLETED", "INCONCLUSIVE", "CONCLUIDO", "INCONCLUSIVO"]),
  })
  .strict();

export type AntigravityToBrainReport = z.infer<typeof AntigravityToBrainReportSchema>;

export function validateBrainHandoff(specRaw: unknown): { success: boolean; data?: BrainToAntigravitySpec; error?: string } {
  const res = BrainToAntigravitySpecSchema.safeParse(specRaw);
  if (!res.success) {
    return {
      success: false,
      error: res.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join("; "),
    };
  }
  return { success: true, data: res.data };
}

export function evaluateAntigravityHandoff(reportRaw: unknown): {
  status: "COMPLETED" | "INCONCLUSIVO";
  data?: AntigravityToBrainReport;
  error?: string;
} {
  const res = AntigravityToBrainReportSchema.safeParse(reportRaw);
  if (!res.success) {
    return {
      status: "INCONCLUSIVO",
      error: `Handoff rejeitado: faltando campos factuais obrigatórios (${res.error.errors.map((e) => e.path.join(".")).join(", ")})`,
    };
  }
  return { status: "COMPLETED", data: res.data };
}
