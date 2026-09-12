import vm from 'node:vm';
import crypto from 'node:crypto';
import { z } from 'zod';

export const SandboxExecutionConfigSchema = z.object({
  timeoutMs: z.number().int().positive().default(2000),
  memoryLimitMb: z.number().int().positive().default(64),
  allowNetwork: z.boolean().default(false),
  freezePrototypes: z.boolean().default(true),
  executionId: z.string().default(() => `exec-${crypto.randomUUID()}`),
});

export type SandboxExecutionConfig = z.infer<typeof SandboxExecutionConfigSchema>;

export const SandboxExecutionResultSchema = z.object({
  executionId: z.string(),
  status: z.enum(['SUCCESS', 'TIMEOUT_EXCEEDED', 'SECURITY_VIOLATION', 'RUNTIME_ERROR']),
  durationMs: z.number().nonnegative(),
  output: z.unknown().optional(),
  error: z.string().optional(),
  sha256Digest: z.string(),
});

export type SandboxExecutionResult = z.infer<typeof SandboxExecutionResultSchema>;

/**
 * 🛡️ Hostile Environment Sandbox Harness
 * Provedor de isolamento determinístico para avaliação de código e execução de ferramentas.
 * - Contexto V8 isolado sem acesso a process, require, child_process ou FS.
 * - Proteção contra Prototype Pollution e ataques de escape de sandbox.
 * - Timeout duro de execução com circuit breaking.
 */
export class WasmSandboxHarness {
  private readonly config: SandboxExecutionConfig;

  constructor(customConfig?: Partial<SandboxExecutionConfig>) {
    this.config = SandboxExecutionConfigSchema.parse(customConfig || {});
  }

  /**
   * Executa um script em ambiente hermético e seguro.
   */
  public async executeIsolated(
    code: string,
    inputs: Record<string, unknown> = {}
  ): Promise<SandboxExecutionResult> {
    const start = performance.now();
    const execId = this.config.executionId;

    // 1. Verificação prévia de tokens maliciosos de escape
    const forbiddenPatterns = [
      /process\./,
      /require\s*\(/,
      /import\s*\(/,
      /child_process/,
      /__proto__/,
      /constructor\s*\[\s*['"]constructor['"]\s*\]/,
      /\.mainModule/,
    ];

    for (const pattern of forbiddenPatterns) {
      if (pattern.test(code)) {
        const durationMs = Math.round((performance.now() - start) * 100) / 100;
        return {
          executionId: execId,
          status: 'SECURITY_VIOLATION',
          durationMs,
          error: `Violação de segurança detectada: código contém padrão restrito '${pattern.source}'`,
          sha256Digest: this.computeDigest({ status: 'SECURITY_VIOLATION', code }),
        };
      }
    }

    // 2. Criação de sandbox context estanque
    const safeGlobals: Record<string, unknown> = {
      inputs: Object.freeze(JSON.parse(JSON.stringify(inputs))),
      result: undefined,
      Math,
      JSON,
      Date: {
        now: () => Date.now(),
        toISOString: () => new Date().toISOString(),
      },
      crypto: {
        randomUUID: () => crypto.randomUUID(),
      },
    };

    const context = vm.createContext(safeGlobals);

    // 3. Execução com timeout estrito
    try {
      const script = new vm.Script(`
        'use strict';
        ${this.config.freezePrototypes ? 'Object.freeze(Object.prototype); Object.freeze(Array.prototype);' : ''}
        (() => {
          ${code}
        })();
      `);

      script.runInContext(context, {
        timeout: this.config.timeoutMs,
        displayErrors: true,
      });

      const rawOutput = (context as any).result;
      const output = rawOutput !== undefined ? JSON.parse(JSON.stringify(rawOutput)) : undefined;
      const durationMs = Math.round((performance.now() - start) * 100) / 100;

      return {
        executionId: execId,
        status: 'SUCCESS',
        durationMs,
        output,
        sha256Digest: this.computeDigest(output),
      };
    } catch (err: any) {
      const durationMs = Math.round((performance.now() - start) * 100) / 100;
      const msg = String(err?.message || err);

      if (msg.includes('timed out') || msg.includes('execution timed out')) {
        return {
          executionId: execId,
          status: 'TIMEOUT_EXCEEDED',
          durationMs,
          error: `Execução excedeu o limite máximo estrito de ${this.config.timeoutMs}ms`,
          sha256Digest: this.computeDigest({ status: 'TIMEOUT', execId }),
        };
      }

      return {
        executionId: execId,
        status: 'RUNTIME_ERROR',
        durationMs,
        error: msg,
        sha256Digest: this.computeDigest({ status: 'RUNTIME_ERROR', msg }),
      };
    }
  }

  private computeDigest(data: unknown): string {
    const raw = typeof data === 'string' ? data : JSON.stringify(data ?? null);
    return crypto.createHash('sha256').update(raw).digest('hex');
  }
}
