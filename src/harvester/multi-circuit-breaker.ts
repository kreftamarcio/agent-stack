import * as fs from 'node:fs';
import * as path from 'node:path';
import { DeadletterEntrySchema, type DeadletterEntry } from './contracts.js';

export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

/**
 * 1. Circuit Breaker de Infraestrutura/Rede (429/5xx)
 * Implementa backoff exponencial com jitter total decorrelacionado
 * e teto duro de 3 tentativas consecutivas.
 */
export class InfraCircuitBreaker {
  public state: CircuitState = 'CLOSED';
  public failures = 0;
  public readonly maxFailures = 3;
  private lastFailureTime = 0;
  private readonly cooldownMs: number;
  private readonly baseBackoffMs: number;

  constructor(baseBackoffMs = 500, cooldownMs = 15000) {
    this.baseBackoffMs = baseBackoffMs;
    this.cooldownMs = cooldownMs;
  }

  public canExecute(): boolean {
    if (this.state === 'CLOSED') return true;
    if (this.state === 'OPEN') {
      const now = Date.now();
      if (now - this.lastFailureTime > this.cooldownMs) {
        this.state = 'HALF_OPEN';
        return true;
      }
      return false;
    }
    // HALF_OPEN
    return true;
  }

  public recordSuccess(): void {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  public recordFailure(statusCode?: number): { state: CircuitState; willRetry: boolean } {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.failures >= this.maxFailures) {
      this.state = 'OPEN';
      return { state: 'OPEN', willRetry: false };
    }

    return { state: this.state, willRetry: true };
  }

  /**
   * Backoff exponencial decorrelacionado com Jitter Total:
   * sleep = uniform_random(0, min(maxBackoff, base * 2^attempt))
   */
  public getDecorrelatedJitterMs(attempt: number, maxBackoffMs = 10000): number {
    const exponential = Math.min(maxBackoffMs, this.baseBackoffMs * Math.pow(2, attempt));
    return Math.floor(Math.random() * exponential);
  }
}

/**
 * 2. Circuit Breaker de Design & AST Healing
 * Monitora tentativas de refatoração do mesmo defeito de schema.
 * Teto duro inegociável de 3 tentativas (maxAttempts <= 3).
 * Ao estourar 3 tentativas, o alvo é movido para deadletter.jsonl
 * com log de hipóteses refutadas.
 */
export class HealingCircuitBreaker {
  public readonly maxAttempts = 3;
  private readonly attemptsMap = new Map<string, number>();
  private readonly errorsMap = new Map<string, string[]>();
  private readonly discardedHypothesesMap = new Map<string, string[]>();
  private readonly deadletters = new Map<string, DeadletterEntry>();
  private readonly deadletterFilePath: string;

  constructor(customDeadletterPath?: string) {
    this.deadletterFilePath =
      customDeadletterPath || path.resolve(process.cwd(), 'deadletter.jsonl');
  }

  public getAttempts(id: string): number {
    return this.attemptsMap.get(id) || 0;
  }

  /**
   * Registra uma tentativa de healing.
   * Retorna true se ainda tem tentativas disponíveis (< 3).
   * Se atingir 3, move para deadletter e retorna false.
   */
  public recordAttempt(
    id: string,
    errorMessage: string,
    hypothesis: string
  ): { canRetry: boolean; currentAttempt: number; deadletterEntry?: DeadletterEntry } {
    const current = (this.attemptsMap.get(id) || 0) + 1;
    this.attemptsMap.set(id, current);

    const errList = this.errorsMap.get(id) || [];
    errList.push(errorMessage);
    this.errorsMap.set(id, errList);

    const hypList = this.discardedHypothesesMap.get(id) || [];
    hypList.push(hypothesis);
    this.discardedHypothesesMap.set(id, hypList);

    if (current >= this.maxAttempts) {
      const entry: DeadletterEntry = {
        id,
        reason: `Excedeu teto de ${this.maxAttempts} tentativas de auto-cura AST`,
        attempts: this.maxAttempts,
        errors: errList,
        discardedHypotheses: hypList,
        timestamp: new Date().toISOString()
      };

      this.deadletters.set(id, entry);
      this.persistDeadletter(entry);

      return { canRetry: false, currentAttempt: current, deadletterEntry: entry };
    }

    return { canRetry: true, currentAttempt: current };
  }

  public isDeadletter(id: string): boolean {
    return this.deadletters.has(id);
  }

  public getDeadletter(id: string): DeadletterEntry | undefined {
    return this.deadletters.get(id);
  }

  public getAllDeadletters(): DeadletterEntry[] {
    return Array.from(this.deadletters.values());
  }

  private persistDeadletter(entry: DeadletterEntry): void {
    const validated = DeadletterEntrySchema.parse(entry);
    const line = JSON.stringify(validated) + '\n';
    try {
      fs.appendFileSync(this.deadletterFilePath, line, 'utf8');
    } catch {
      // Isolamento de falha de I/O
    }
  }
}

/**
 * 3. Circuit Breaker de Eval Bateria
 * Amostragem estatística de trajetórias governada por orçamento de tokens
 * (sem teto artificial de iterações, fail-closed por esgotamento de quota).
 */
export class EvalBatteryCircuitBreaker {
  private tokensConsumed = 0;
  private readonly tokenBudget: number;
  private completedTrajectories = 0;

  constructor(tokenBudget = 2_000_000) {
    this.tokenBudget = tokenBudget;
  }

  public recordTrajectoryTokens(tokens: number): {
    canContinue: boolean;
    remainingTokens: number;
    budgetExceeded: boolean;
  } {
    this.tokensConsumed += tokens;
    this.completedTrajectories++;

    const remaining = Math.max(0, this.tokenBudget - this.tokensConsumed);
    const exceeded = this.tokensConsumed >= this.tokenBudget;

    return {
      canContinue: !exceeded,
      remainingTokens: remaining,
      budgetExceeded: exceeded
    };
  }

  public hasBudget(): boolean {
    return this.tokensConsumed < this.tokenBudget;
  }

  public getMetrics(): {
    tokensConsumed: number;
    tokenBudget: number;
    completedTrajectories: number;
    utilizationRatio: number;
  } {
    return {
      tokensConsumed: this.tokensConsumed,
      tokenBudget: this.tokenBudget,
      completedTrajectories: this.completedTrajectories,
      utilizationRatio: Number((this.tokensConsumed / this.tokenBudget).toFixed(4))
    };
  }
}

/**
 * Suite Tripla de Circuit Breakers Desacoplados
 */
export class TripleCircuitBreakerSuite {
  public readonly infra: InfraCircuitBreaker;
  public readonly healing: HealingCircuitBreaker;
  public readonly eval: EvalBatteryCircuitBreaker;

  constructor(
    customPaths?: { deadletterPath?: string },
    budgets?: { tokenBudget?: number; baseBackoffMs?: number }
  ) {
    this.infra = new InfraCircuitBreaker(budgets?.baseBackoffMs);
    this.healing = new HealingCircuitBreaker(customPaths?.deadletterPath);
    this.eval = new EvalBatteryCircuitBreaker(budgets?.tokenBudget);
  }
}
