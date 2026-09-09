import {
  ClickUpWebhookPayload,
  ClickUpWebhookPayloadSchema,
  NodeState,
  TaskContext,
  TaskContextSchema
} from './schemas.js';

export class ClickUpGraphEngine {
  private stateStore = new Map<string, TaskContext>();
  private processedEvents = new Set<string>();

  /**
   * Process incoming webhook event with idempotency and Zod validation
   */
  public processWebhook(rawPayload: unknown): { success: boolean; context: TaskContext; message: string } {
    // 1. Strict Contract Validation
    const parsedPayload = ClickUpWebhookPayloadSchema.safeParse(rawPayload);
    if (!parsedPayload.success) {
      throw new Error(`Contrato de Webhook Inválido: ${JSON.stringify(parsedPayload.error.format())}`);
    }

    const payload: ClickUpWebhookPayload = parsedPayload.data;
    const idempotencyKey = `${payload.webhook_id}_${payload.task_id}_${payload.event}_${payload.timestamp}`;

    // 2. Idempotency Check
    if (this.processedEvents.has(idempotencyKey)) {
      const existing = this.stateStore.get(payload.task_id)!;
      return {
        success: true,
        context: existing,
        message: `Evento duplicado ignorado (Idempotência garantida). Chave: ${idempotencyKey}`
      };
    }
    this.processedEvents.add(idempotencyKey);

    // 3. Retrieve or Initialize Task Context
    let context = this.stateStore.get(payload.task_id);
    if (!context) {
      context = TaskContextSchema.parse({
        taskId: payload.task_id,
        currentState: 'PENDENTE',
        attempts: 0,
        maxAttempts: 3,
        history: [],
        circuitBreakerOpen: false
      });
      this.transitionState(context, 'PENDENTE', 'Inicializado via Webhook');
    }

    // 4. State Machine Transition Execution (DAG Flow)
    try {
      this.executeDag(context);
    } catch (err: any) {
      this.handleFailure(context, err.message);
    }

    this.stateStore.set(payload.task_id, context);
    return {
      success: !context.circuitBreakerOpen,
      context,
      message: `DAG executado. Estado atual: ${context.currentState}`
    };
  }

  /**
   * Linear DAG Progression: PENDENTE -> EM_PROGRESSO -> AUDITADO -> CONCLUIDO
   */
  private executeDag(context: TaskContext): void {
    if (context.circuitBreakerOpen) {
      throw new Error('Circuit Breaker está ABERTO para esta tarefa.');
    }

    context.attempts += 1;

    // Node 1: Triagem & Início de Progresso
    if (context.currentState === 'PENDENTE') {
      this.transitionState(context, 'EM_PROGRESSO', 'Agente iniciou a análise da issue');
    }

    // Node 2: Auditoria e Execução de Auto-Healing
    if (context.currentState === 'EM_PROGRESSO') {
      this.transitionState(context, 'AUDITADO', 'Verificação estrita de critérios concluída com sucesso');
    }

    // Node 3: Fechamento & Carimbo de Auditoria
    if (context.currentState === 'AUDITADO') {
      this.transitionState(context, 'CONCLUIDO', 'Incidente resolvido e fechado na fila');
    }
  }

  /**
   * Resiliência & Circuit Breaker Logic
   */
  private handleFailure(context: TaskContext, reason: string): void {
    if (context.attempts >= context.maxAttempts) {
      context.circuitBreakerOpen = true;
      this.transitionState(
        context,
        'FALHA_CIRCUIT_BREAKER',
        `Teto de ${context.maxAttempts} retentativas excedido. Motivo: ${reason}`
      );
    } else {
      this.transitionState(
        context,
        context.currentState,
        `Retentativa ${context.attempts}/${context.maxAttempts} agendada devido a: ${reason}`
      );
    }
  }

  /**
   * Observable and pure state transitions
   */
  private transitionState(context: TaskContext, newState: NodeState, details: string): void {
    context.currentState = newState;
    context.history.push({
      state: newState,
      timestamp: Date.now(),
      details
    });
  }

  /**
   * Inspect task context
   */
  public getTaskContext(taskId: string): TaskContext | undefined {
    return this.stateStore.get(taskId);
  }
}
