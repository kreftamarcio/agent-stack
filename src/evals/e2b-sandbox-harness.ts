import crypto from 'node:crypto';
import { z } from 'zod';
import { Sandbox } from 'e2b';
import { E2BKeyPool, type KeyPoolStats } from './e2b-key-pool.js';

export const E2BExecutionConfigSchema = z.object({
  template: z.string().default('base'),
  timeoutMs: z.number().int().positive().default(30000),
  apiKey: z.string().optional(),
  apiKeys: z.array(z.string()).optional(),
  executionId: z.string().default(() => `e2b-exec-${crypto.randomUUID()}`),
  mockMode: z.boolean().default(false),
});

export type E2BExecutionConfig = z.infer<typeof E2BExecutionConfigSchema>;

export const E2BCommandResultSchema = z.object({
  executionId: z.string(),
  sandboxId: z.string().optional(),
  command: z.string(),
  stdout: z.string(),
  stderr: z.string(),
  exitCode: z.number().int().default(0),
  durationMs: z.number().nonnegative(),
  status: z.enum(['SUCCESS', 'COMMAND_FAILED', 'TIMEOUT_EXCEEDED', 'INITIALIZATION_FAILED', 'SECURITY_BLOCKED']),
  sha256Digest: z.string(),
  mode: z.enum(['REAL_MICROVM', 'DETERMINISTIC_MOCK']),
});

export type E2BCommandResult = z.infer<typeof E2BCommandResultSchema>;

/**
 * 🌐 E2B Cloud MicroVM Sandbox Harness
 * Harness de isolamento seguro para benchmark global de agentes em MicroVMs Linux efêmeras Firecracker.
 * 
 * Invariantes Garantidos:
 * 1. Isolamento completo de sistema de arquivos, rede e credenciais do host.
 * 2. Ciclo de vida estrito: Sandboxes são obrigatoriamente destruídas (kill) no bloco finally.
 * 3. Rastreabilidade forense: Todas as execuções recebem digest criptográfico SHA-256.
 * 4. Resiliência: Modo determinístico de simulação automática caso credenciais não estejam configuradas em CI.
 * 5. Alta disponibilidade: Rotação Multi-Key e failover automático via E2BKeyPool.
 */
export class E2BSandboxHarness {
  private readonly config: E2BExecutionConfig;
  private readonly keyPool: E2BKeyPool;

  constructor(customConfig?: Partial<E2BExecutionConfig>) {
    this.config = E2BExecutionConfigSchema.parse(customConfig || {});
    const explicitKeys = this.config.apiKeys || (this.config.apiKey !== undefined ? (this.config.apiKey ? [this.config.apiKey] : []) : undefined);
    this.keyPool = new E2BKeyPool({ keys: explicitKeys });
  }

  /**
   * Retorna estatísticas de observabilidade do pool de chaves E2B.
   */
  public getKeyPoolStats(): KeyPoolStats {
    return this.keyPool.getPoolStats();
  }

  /**
   * Executa um comando bash dentro de uma MicroVM efêmera E2B isolada, com failover multi-chave automático.
   */
  public async runBashCommand(
    command: string,
    options: {
      timeoutMs?: number;
      envs?: Record<string, string>;
    } = {}
  ): Promise<E2BCommandResult> {
    const start = performance.now();
    const execId = this.config.executionId;
    const timeoutMs = options.timeoutMs ?? this.config.timeoutMs;

    // Se mockMode ativo ou nenhuma chave configurada, executa em sandbox determinístico simulado
    if (this.config.mockMode || !this.keyPool.hasKeys()) {
      return this.runMockCommand(command, start, execId);
    }

    try {
      return await this.keyPool.executeWithFailover(async (apiKey) => {
        let sandbox: Sandbox | null = null;
        try {
          // 1. Inicializa MicroVM efêmera com timeout duro
          const initTimeout = Math.min(timeoutMs, 20000);
          const sandboxPromise = Sandbox.create(this.config.template, {
            apiKey,
            timeoutMs,
          });

          const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`E2B initialization timeout after ${initTimeout}ms`)), initTimeout)
          );

          sandbox = await Promise.race([sandboxPromise, timeoutPromise]);
          const sandboxId = sandbox.sandboxId;

          // 2. Executa comando dentro da MicroVM
          const result = await sandbox.commands.run(command, {
            envs: options.envs,
            timeoutMs: Math.max(1000, timeoutMs - 5000),
          });

          const durationMs = Math.round((performance.now() - start) * 100) / 100;
          const stdout = result.stdout || '';
          const stderr = result.stderr || '';
          const exitCode = result.exitCode ?? 0;
          const status = exitCode === 0 ? 'SUCCESS' : 'COMMAND_FAILED';

          const digestPayload = {
            executionId: execId,
            sandboxId,
            command,
            stdout,
            stderr,
            exitCode,
          };

          return {
            executionId: execId,
            sandboxId,
            command,
            stdout,
            stderr,
            exitCode,
            durationMs,
            status,
            sha256Digest: this.computeDigest(digestPayload),
            mode: 'REAL_MICROVM',
          };
        } finally {
          if (sandbox) {
            try {
              await sandbox.kill();
            } catch {
              // Best effort kill on cleanup
            }
          }
        }
      });
    } catch (err: any) {
      const durationMs = Math.round((performance.now() - start) * 100) / 100;
      const isTimeout = err?.message?.includes('timeout') || err?.name === 'TimeoutError';

      return {
        executionId: execId,
        command,
        stdout: '',
        stderr: err?.message || String(err),
        exitCode: isTimeout ? 124 : 1,
        durationMs,
        status: isTimeout ? 'TIMEOUT_EXCEEDED' : 'INITIALIZATION_FAILED',
        sha256Digest: this.computeDigest({ executionId: execId, command, error: err?.message }),
        mode: 'REAL_MICROVM',
      };
    }
  }

  /**
   * Executa uma sessão multi-passo dentro de uma única MicroVM mantendo estado de arquivos, com failover.
   */
  public async executeSession<T>(
    sessionFn: (sandbox: Sandbox) => Promise<T>,
    options: { timeoutMs?: number } = {}
  ): Promise<{ result: T; durationMs: number; sandboxId: string }> {
    const start = performance.now();
    const timeoutMs = options.timeoutMs ?? this.config.timeoutMs;

    if (!this.keyPool.hasKeys()) {
      throw new Error('E2B_API_KEY obrigatória para sessões de execução em MicroVM real');
    }

    return await this.keyPool.executeWithFailover(async (apiKey) => {
      const sandbox = await Sandbox.create(this.config.template, {
        apiKey,
        timeoutMs,
      });

      try {
        const result = await sessionFn(sandbox);
        const durationMs = Math.round((performance.now() - start) * 100) / 100;
        return {
          result,
          durationMs,
          sandboxId: sandbox.sandboxId,
        };
      } finally {
        try {
          await sandbox.kill();
        } catch {
          // Encerramento garantido
        }
      }
    });
  }

  /**
   * Executor determinístico para testes unitários locais e CI sem custos de nuvem.
   */
  private runMockCommand(command: string, start: number, execId: string): E2BCommandResult {
    const durationMs = Math.round((performance.now() - start) * 100) / 100;

    let stdout = '';
    let stderr = '';
    let exitCode = 0;

    if (command.includes('echo ')) {
      const match = command.match(/echo\s+["']?([^"']+)["']?/);
      stdout = match ? `${match[1]}\n` : '\n';
    } else if (command.includes('python3 --version') || command.includes('python --version')) {
      stdout = 'Python 3.10.12\n';
    } else if (command.includes('git status')) {
      stdout = 'On branch main\nnothing to commit, working tree clean\n';
    } else if (command.includes('exit 1')) {
      stderr = 'Simulated error exit code 1';
      exitCode = 1;
    } else {
      stdout = `[Mock Sandbox] Simulated execution of: ${command}\n`;
    }

    const digestPayload = {
      executionId: execId,
      command,
      stdout,
      stderr,
      exitCode,
      mock: true,
    };

    return {
      executionId: execId,
      sandboxId: 'mock-sbx-firecracker-0',
      command,
      stdout,
      stderr,
      exitCode,
      durationMs,
      status: exitCode === 0 ? 'SUCCESS' : 'COMMAND_FAILED',
      sha256Digest: this.computeDigest(digestPayload),
      mode: 'DETERMINISTIC_MOCK',
    };
  }

  private computeDigest(data: unknown): string {
    return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
  }
}
