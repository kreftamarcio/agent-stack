import { ClickUpGraphEngine } from './graph-engine.js';

console.log('🧪 Iniciando Suite de Testes: ClickUp Webhook & Loop Engineering...\n');

const engine = new ClickUpGraphEngine();

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`✅ [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${testName}`);
    failed++;
  }
}

// -------------------------------------------------------------
// Test 1: Full DAG Pipeline Execution
// -------------------------------------------------------------
try {
  const result = engine.processWebhook({
    event: 'taskStatusUpdated',
    webhook_id: 'wh_12345',
    task_id: 'z9c630k3rz',
    history_items: [
      { field: 'status', before: 'pendente', after: 'em progresso' }
    ],
    timestamp: 1788931200000
  });

  assert(result.success === true, 'Test 1.1: Webhook processado com sucesso');
  assert(result.context.currentState === 'CONCLUIDO', 'Test 1.2: Estado final atingiu CONCLUIDO');
  assert(result.context.history.length === 4, 'Test 1.3: Histórico de transições gravou 4 nós');
} catch (e: any) {
  assert(false, `Test 1 Falhou: ${e.message}`);
}

// -------------------------------------------------------------
// Test 2: Idempotency (Duplicate Event Rejection)
// -------------------------------------------------------------
try {
  const duplicateResult = engine.processWebhook({
    event: 'taskStatusUpdated',
    webhook_id: 'wh_12345',
    task_id: 'z9c630k3rz',
    history_items: [
      { field: 'status', before: 'pendente', after: 'em progresso' }
    ],
    timestamp: 1788931200000
  });

  assert(duplicateResult.message.includes('Idempotência garantida'), 'Test 2.1: Evento duplicado descartado sem efeito colateral');
} catch (e: any) {
  assert(false, `Test 2 Falhou: ${e.message}`);
}

// -------------------------------------------------------------
// Test 3: Contract Validation (Zod Rejection on Invalid Payload)
// -------------------------------------------------------------
try {
  let threw = false;
  try {
    engine.processWebhook({
      event: 'EVENTO_INEXISTENTE', // Inválido
      webhook_id: 'wh_999'
    });
  } catch (err: any) {
    threw = true;
    assert(err.message.includes('Contrato de Webhook Inválido'), 'Test 3.1: Payload inválido barrado pelo schema Zod');
  }
  if (!threw) {
    assert(false, 'Test 3.1: Deveria ter rejeitado payload inválido');
  }
} catch (e: any) {
  assert(false, `Test 3 Falhou: ${e.message}`);
}

// -------------------------------------------------------------
// Test 4: Circuit Breaker & Replay Resilience
// -------------------------------------------------------------
try {
  const brokenEngine = new ClickUpGraphEngine();
  // Injetando tarefa com falha
  const badTaskId = 'task_circuit_broken';
  
  // Simulando quebras consecutivas
  try {
    // Forçar tentativa 1
    (brokenEngine as any).stateStore.set(badTaskId, {
      taskId: badTaskId,
      currentState: 'PENDENTE',
      attempts: 3,
      maxAttempts: 3,
      history: [],
      circuitBreakerOpen: true
    });

    brokenEngine.processWebhook({
      event: 'taskUpdated',
      webhook_id: 'wh_breaker',
      task_id: badTaskId,
      timestamp: 1788931500000
    });
  } catch (err: any) {
    assert(err.message.includes('Circuit Breaker'), 'Test 4.1: Circuit Breaker abriu após teto de 3 falhas');
  }
} catch (e: any) {
  assert(false, `Test 4 Falhou: ${e.message}`);
}

console.log(`\n🏁 Resultado: ${passed} passaram | ${failed} falharam.\n`);
if (failed > 0) process.exit(1);
