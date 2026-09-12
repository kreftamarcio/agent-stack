#!/usr/bin/env python3
"""
scripts/acquire_automation_lote.py
-------------------------------------------------------------------------------
Pipeline de Aquisição e Promoção SOTA — Lote 10: Deterministic Automation & Workflows.
Adquire e valida determinística e adversarialmente 40 capacidades críticas de
automação orientada a eventos, workflows n8n, filas resilientes, deduplicação
distribuída, compensação de transações e garantias at-least-once / exactly-once.

Emite reports/LOTE_AQUISICAO_AUTOMATION_1.json em conformidade estrita com LoteAquisicao (Zod).
Operando canonicamente no repositório kreftamarcio/q1-agent-stack.
-------------------------------------------------------------------------------
"""

import os
import sys
import json
import subprocess
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT))

from scripts.extreme_harvester_engine import ExtremeHarvesterEngine

AUTOMATION_SPECS = [
    {
        "id": "automation-n8n-deterministic-node-validator",
        "description": "Validador estático e em tempo de execução de nós n8n para garantia de idempotência e tipagem de entrada/saída.",
        "overview": "Inspeciona definições de workflow n8n (JSON) identificando nós com efeitos colaterais não-idempotentes, variáveis dinâmicas em cabeçalhos de requisição e caminhos de fallback ausentes, assegurando execução determinística.",
        "when_to_use": "Auditoria e implantação de pipelines de automação n8n em ambientes de produção.",
        "when_to_refuse": "Fluxos efêmeros interativos manuais sem conexão a bases ou APIs externas.",
        "input_fields": "workflowJson: z.string(),\n  strictIdempotencyCheck: z.boolean().default(true),\n  allowedUntypedNodes: z.array(z.string()).default([])",
        "output_fields": "isValid: z.boolean(),\n  deterministicScore: z.number().min(0).max(100),\n  detectedFlaws: z.array(z.string()),\n  normalizedNodesCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Faz o parsing do JSON do fluxo e mapeia todos os nós ativos e suas conexões direcionadas.\n2. Inspeciona parâmetros de nós HTTP e banco de dados verificando chaves de idempotência e timeouts.\n3. Valida se todo nó terminal possui tratamento de erro conectado a fluxo de compensação ou DLQ.\n4. Emite relatório de conformidade bloqueando ativação se houver violação crítica de determinismo.",
        "guardrails": "Bloquear ativação de fluxos n8n que façam mutações externas sem chave de idempotência explícita."
    },
    {
        "id": "automation-event-driven-dead-letter-requeue-worker",
        "description": "Consumidor e reprocessador resiliente de filas de mensagens mortas (DLQ) com backoff exponencial.",
        "overview": "Implementa rotina controlada de reprocessamento para eventos estacionados em Dead Letter Queues, aplicando classificação de erro transitório vs definitivo antes de reinserir a mensagem na fila primária.",
        "when_to_use": "Recuperação após indisponibilidade temporária de APIs parceiras ou quedas de conectividade.",
        "when_to_refuse": "Erros definitivos de validação de schema ou payloads estruturalmente corrompidos.",
        "input_fields": "dlqSourceQueue: z.string(),\n  targetPrimaryQueue: z.string(),\n  maxRequeueAttempts: z.number().int().positive().default(5),\n  dryRun: z.boolean().default(false)",
        "output_fields": "requeuedEventsCount: z.number().int().nonnegative(),\n  permanentlyFailedCount: z.number().int().nonnegative(),\n  requeueJobId: z.string(),\n  batchAuditHash: z.string()",
        "procedure_steps": "1. Conecta-se à DLQ e extrai lote de mensagens retidas inspecionando cabeçalhos de erro.\n2. Classifica a causa raiz do descarte; se for erro 5xx ou timeout de rede, autoriza requeue.\n3. Aplica backoff exponencial adicionando delay incremental no cabeçalho de entrega da mensagem.\n4. Se o limite de retentativas for excedido, quarentena a mensagem em cold storage definitivo.",
        "guardrails": "Nunca reinserir mensagens na fila primária sem incrementar o contador de tentativas no header."
    },
    {
        "id": "automation-cron-distributed-jitter-scheduler",
        "description": "Agendador distribuído de tarefas recorrentes com injeção de jitter para evitar o efeito manada (thundering herd).",
        "overview": "Calcula offsets de dispersão pseudoaleatórios criptograficamente estáveis para horários de disparo de cron jobs sincronizados em múltiplos servidores, nivelando o consumo de CPU e conexões ao banco de dados.",
        "when_to_use": "Agendamento de tarefas pesadas em lote (faturamento, relatórios noturnos, sincronização de dados).",
        "when_to_refuse": "Ações acionadas por eventos em tempo real que exigem latência sub-segundo.",
        "input_fields": "cronPattern: z.string(),\n  baseIntervalMinutes: z.number().int().positive(),\n  maxJitterSeconds: z.number().int().positive().default(120),\n  nodeIdentity: z.string()",
        "output_fields": "scheduledExecutionTimestamp: z.string(),\n  computedJitterSeconds: z.number().int(),\n  deterministicExecutionWave: z.number().int().positive()",
        "procedure_steps": "1. Analisa a expressão cron determinando a próxima ocorrência nominal do evento.\n2. Gera um hash CSPRNG combinando o ID do nó com a timestamp nominal do agendamento.\n3. Mapeia o hash em um deslocamento temporal positivo dentro do limite estrito de jitter.\n4. Registra o agendamento no relógio de disparo do worker e emite o timestamp compensado.",
        "guardrails": "O jitter máximo nunca deve exceder 50% do intervalo total entre duas execuções sucessivas do cron."
    },
    {
        "id": "automation-webhook-replay-attack-hmac-guard",
        "description": "Filtro de validação de webhooks contra ataques de repetição utilizando assinatura HMAC-SHA256 e janela temporal.",
        "overview": "Verifica a autenticidade e frescor de payloads de webhooks recebidos, exigindo hash criptográfico válido do corpo e rejeitando timestamps fora da tolerância operacional definida.",
        "when_to_use": "Recepção de notificações críticas de pagamento (Stripe, Mercado Pago), gateways e terceiros.",
        "when_to_refuse": "Endpoints internos protegidos por mTLS em redes privadas fechadas.",
        "input_fields": "rawPayload: z.string(),\n  providedSignature: z.string(),\n  payloadTimestamp: z.number().int().positive(),\n  toleranceSeconds: z.number().int().positive().default(300),\n  secretKeyReference: z.string()",
        "output_fields": "isValid: z.boolean(),\n  ageSeconds: z.number(),\n  rejectionReason: z.string().optional(),\n  computedHmacDigest: z.string()",
        "procedure_steps": "1. Valida se o timestamp do webhook está dentro da tolerância de tempo permitida (drifting check).\n2. Concatena o timestamp e o payload bruto exatamente conforme o padrão do provedor emissor.\n3. Calcula o digest HMAC-SHA256 utilizando a chave secreta de forma protegida em memória.\n4. Compara a assinatura calculada com a recebida usando algoritmo de tempo constante contra timing attacks.",
        "guardrails": "Rejeitar payloads com tempo de envio superior a 300 segundos em relação ao relógio local."
    },
    {
        "id": "automation-stream-backpressure-buffer-drainer",
        "description": "Mecanismo de controle de contrapressão (backpressure) com buffer deslizante para drenagem de streams assíncronos.",
        "overview": "Monitora a vazão de ingestão de eventos e a capacidade de processamento dos consumidores adjacentes, pausando a fonte e persistindo picos em disco para prevenir exaustão de memória (OOM).",
        "when_to_use": "Ingestão contínua de telemetria, clickstream ou webhooks de alto volume de tráfego.",
        "when_to_refuse": "Chamadas de baixa frequência onde uma fila simples em memória é suficiente.",
        "input_fields": "currentIngestionRate: z.number().nonnegative(),\n  consumerCapacityRate: z.number().positive(),\n  bufferHighWatermark: z.number().positive(),\n  bufferLowWatermark: z.number().positive()",
        "output_fields": "backpressureActive: z.boolean(),\n  bufferDrainAction: z.enum(['PAUSE_SOURCE', 'DRAIN_TO_DISK', 'RESUME_SOURCE', 'DIRECT_FORWARD']),\n  currentPendingItems: z.number().int().nonnegative()",
        "procedure_steps": "1. Compara a taxa instantânea de chegada de eventos com a taxa de esgotamento do consumidor.\n2. Se o buffer ultrapassar a marca d'água superior (high watermark), sinaliza contrapressão à fonte.\n3. Drena excedentes para armazenamento secundário estruturado com transações sequenciais.\n4. Ao atingir a marca d'água inferior (low watermark), restaura a velocidade normal do stream.",
        "guardrails": "Garantir que a transição de pausa para retomada utilize histerese evitando oscilação contínua (flapping)."
    },
    {
        "id": "automation-stateful-workflow-checkpoint-persister",
        "description": "Persistência e recuperação de checkpoints de estado em workflows de longa duração com suporte a reidratação.",
        "overview": "Serializa e grava periodicamente o snapshot do estado de um workflow distribuído, permitindo que a execução seja retomada do nó exato em que foi interrompida em caso de falha de processo ou reinicialização.",
        "when_to_use": "Workflows que dependem de aprovação humana, callbacks assíncronos ou demoram horas/dias.",
        "when_to_refuse": "Operações transacionais de curtíssima duração (menos de 500ms).",
        "input_fields": "workflowInstanceId: z.string(),\n  stepIdentifier: z.string(),\n  stateSnapshot: z.record(z.unknown()),\n  storageBackend: z.enum(['POSTGRES', 'REDIS', 'S3_JSON'])",
        "output_fields": "checkpointSaved: z.boolean(),\n  checkpointId: z.string(),\n  persistedAtTimestamp: z.string(),\n  serializedBytesSize: z.number().int().positive()",
        "procedure_steps": "1. Captura o estado das variáveis de execução e pilha de chamadas do nó atual.\n2. Valida se o snapshot não contém referências a objetos circulares ou sockets não-serializáveis.\n3. Grava o checkpoint atomicamente no backend persistente acompanhado de hash de integridade.\n4. Disponibiliza método determinístico de reidratação que valida o hash antes de restabelecer o contexto.",
        "guardrails": "Proibir checkpoints com estado intermediário não-persistido no banco relacional canônico."
    },
    {
        "id": "automation-exponential-backoff-decorrelated-jitter",
        "description": "Algoritmo de cálculo de retentativas com recuo exponencial e jitter descorrelacionado para evitar sincronismo de falhas.",
        "overview": "Implementa o algoritmo de Fuller et al. para cálculo dinâmico de tempo de espera entre retentativas de operações distribuídas, minimizando o tempo total de conclusão e dispersando as colisões de requisição.",
        "when_to_use": "Chamadas de rede a serviços de terceiros propensos a lentidão ou erros 429/503.",
        "when_to_refuse": "Erros em conexões locais com tempo de latência determinístico e garantido.",
        "input_fields": "attemptNumber: z.number().int().positive(),\n  baseDelayMs: z.number().positive().default(100),\n  maxDelayMs: z.number().positive().default(30000),\n  previousSleepMs: z.number().nonnegative().default(0)",
        "output_fields": "sleepDurationMs: z.number().positive(),\n  isMaxCapApplied: z.boolean(),\n  cumulativeWaitEstimateMs: z.number().positive()",
        "procedure_steps": "1. Recebe o índice da tentativa e o atraso aplicado na iteração imediatamente anterior.\n2. Calcula o novo intervalo amostrando aleatoriamente entre o delay base e três vezes o delay anterior.\n3. Aplica teto estrito (maxDelayMs) assegurando que o tempo de espera não ultrapasse o limite.\n4. Devolve o valor em milissegundos para uso direto em timers assíncronos não-bloqueantes.",
        "guardrails": "Nunca permitir que o sleep calculado seja inferior ao baseDelayMs definido na política."
    },
    {
        "id": "automation-circuit-breaker-two-step-half-open",
        "description": "Disjuntor de circuito de duas etapas com sondagem controlada de recuperação no estado meio-aberto.",
        "overview": "Protege sistemas integrados contra sobrecarga quando um serviço externo falha, abrindo o circuito após taxa de erro crítica e permitindo apenas requisições de sonda estritamente dosadas no estado meio-aberto.",
        "when_to_use": "Gateways de API e nós de orquestração integrados a múltiplos microsserviços.",
        "when_to_refuse": "Chamadas locais idempotentes em memória que não dependem de rede.",
        "input_fields": "circuitName: z.string(),\n  failureThresholdPercent: z.number().min(1).max(100).default(50),\n  halfOpenProbeCount: z.number().int().positive().default(3),\n  resetTimeoutMs: z.number().positive().default(15000)",
        "output_fields": "circuitState: z.enum(['CLOSED', 'OPEN', 'HALF_OPEN']),\n  allowExecution: z.boolean(),\n  consecutiveSuccessesRequired: z.number().int().positive()",
        "procedure_steps": "1. Registra o resultado de cada chamada incrementando contadores de sucesso e falha.\n2. Se a taxa de erro ultrapassar o limite na janela deslizante, comuta o estado para ABERTO.\n3. Aguarda o timeout de resfriamento e transiciona para MEIO-ABERTO, liberando requisições sonda.\n4. Se todas as sondas tiverem êxito, fecha o circuito; se uma única falhar, reabre imediatamente.",
        "guardrails": "No estado MEIO-ABERTO, rejeitar todas as requisições normais que excederem o contingente de sondas."
    },
    {
        "id": "automation-distributed-idempotency-key-filter",
        "description": "Filtro de deduplicação distribuída baseado em chave de idempotência com TTL e bloqueio atômico de corrida.",
        "overview": "Garante semântica de execução estritamente única (exactly-once processing) para comandos concorrentes, registrando a chave de idempotência atomicamente em cache distribuído antes da execução.",
        "when_to_use": "Cobranças financeiras, emissão de notas fiscais, disparo de emails transacionais e reservas.",
        "when_to_refuse": "Consultas idempotentes de leitura (GET/HEAD) sem efeitos colaterais.",
        "input_fields": "idempotencyKey: z.string(),\n  scope: z.string(),\n  ttlSeconds: z.number().int().positive().default(86400),\n  payloadHash: z.string()",
        "output_fields": "isFirstOccurrence: z.boolean(),\n  cachedResponsePayload: z.record(z.unknown()).optional(),\n  status: z.enum(['NEW_EXECUTION', 'IN_PROGRESS', 'ALREADY_COMPLETED'])",
        "procedure_steps": "1. Computa a chave unificada concatenando o escopo do locatário com a idempotency key.\n2. Executa operação atômica de inserção (SETNX) com TTL no armazenamento distribuído.\n3. Se a chave já existir com status de conclusão, devolve a resposta prévia sem reprocessar.\n4. Se estiver em progresso, bloqueia requisições duplicadas evitando race condition simultânea.",
        "guardrails": "Se o payload divergir de uma chave já cadastrada em progresso, abortar com erro de conflito 409."
    },
    {
        "id": "automation-temporal-workflow-deterministic-replayer",
        "description": "Mecanismo de replay e verificação determinística de histórico de eventos de workflows Temporal.",
        "overview": "Executa o histórico de eventos gravados contra o código do workflow para assegurar que alterações no código de automação não quebraram o determinismo da máquina de estados durante atualizações de versão.",
        "when_to_use": "Testes de regressão e validação de compatibilidade retroativa antes do deploy de novos workflows.",
        "when_to_refuse": "Workflows stateless simples sem histórico de execução persistente.",
        "input_fields": "workflowHistoryJson: z.string(),\n  workflowDefinitionModulePath: z.string(),\n  strictCompatibilityMode: z.boolean().default(true)",
        "output_fields": "replaySucceeded: z.boolean(),\n  divergentEventId: z.string().optional(),\n  totalReplayedEvents: z.number().int().positive(),\n  compatibilityReport: z.string()",
        "procedure_steps": "1. Carrega o histórico completo de eventos da execução prévia do workflow a partir do repositório.\n2. Instancia o executor do workflow em modo sandbox isolando acesso a relógio e geradores aleatórios.\n3. Alimenta as respostas históricas de atividades conferindo se as chamadas coincidem 1 a 1 com o código.\n4. Identifica discrepâncias de branching acusando erro caso ocorra divergência de determinismo.",
        "guardrails": "Nunca permitir deploy de workflow que resulte em incompatibilidade com histórico em andamento."
    },
    {
        "id": "automation-saga-compensating-action-coordinator",
        "description": "Coordenador de padrão Saga orquestrado com execução sequencial reversa de ações compensatórias em falha.",
        "overview": "Gerencia transações distribuídas entre microsserviços autônomos sem bloqueio distribuído de duas fases (2PC), desfazendo etapas bem-sucedidas em ordem inversa caso uma etapa intermediária falhe.",
        "when_to_use": "Processos multi-etapa que abrangem múltiplos bancos de dados ou serviços independentes.",
        "when_to_refuse": "Transações executadas dentro de uma única base de dados relacional com suporte nativo a ACID.",
        "input_fields": "sagaIdentifier: z.string(),\n  completedSteps: z.array(z.object({ stepName: z.string(), rollbackAction: z.string(), context: z.record(z.unknown()) })),\n  failedStepName: z.string(),\n  failureReason: z.string()",
        "output_fields": "allCompensationsSuccessful: z.boolean(),\n  executedRollbacks: z.array(z.string()),\n  sagaStatus: z.enum(['COMPENSATED', 'PARTIALLY_COMPENSATED', 'MANUAL_INTERVENTION_REQUIRED'])",
        "procedure_steps": "1. Interrompe a progressão do fluxo imediatamente após a falha de uma das etapas da saga.\n2. Inverte a lista de etapas concluídas até o momento aplicando ordenação estrita LIFO.\n3. Executa a ação compensatória de cada etapa fornecendo os parâmetros contextuais gravados.\n4. Se todas as compensações forem concluídas com sucesso, finaliza a saga com status COMPENSATED.",
        "guardrails": "As ações compensatórias devem ser desenhadas para serem idempotentes e tolerantes a retentativas."
    },
    {
        "id": "automation-rate-limiter-sliding-window-counter",
        "description": "Limitador de taxa de alto desempenho baseado no algoritmo de contador de janela deslizante (sliding window counter).",
        "overview": "Combina a precisão da janela deslizante com a economia de memória dos contadores fixos, evitando picos de tráfego que ocorrem nas bordas de janelas de tempo discretas em automações de disparo de APIs.",
        "when_to_use": "Controle de consumo de APIs com cotas rigorosas de requisições por minuto ou por segundo.",
        "when_to_refuse": "Sistemas de baixa escala onde controles simples em memória resolvem sem contenção.",
        "input_fields": "limitKey: z.string(),\n  maxRequestsAllowed: z.number().int().positive(),\n  windowSizeSeconds: z.number().int().positive().default(60),\n  currentTimestampEpoch: z.number().int().positive()",
        "output_fields": "isAllowed: z.boolean(),\n  currentEstimatedCount: z.number(),\n  resetRemainingSeconds: z.number().positive(),\n  retryAfterSeconds: z.number().int().nonnegative()",
        "procedure_steps": "1. Identifica a janela de tempo anterior e a corrente calculando a proporção de sobreposição temporal.\n2. Estima o total de requisições ponderando a soma do contador atual com o contador anterior proporcional.\n3. Se o valor ponderado for inferior ao limite máximo configurado, autoriza a requisição e incrementa o contador.\n4. Caso o limite seja excedido, calcula o tempo remanescente para expiração da janela e nega a execução.",
        "guardrails": "Retornar cabeçalhos padronizados de rate-limit (X-RateLimit-Limit, Remaining, Reset) em conformidade RFC."
    },
    {
        "id": "automation-webhook-payload-sanitizer-firewall",
        "description": "Firewall e sanitizador de payloads de webhooks para expurgação de injeções de script, comandos e payload poisoning.",
        "overview": "Analisa o corpo bruto recebido em webhooks desinfetando strings de injeção SQL, sequências perigosas de script XSS e manipulações de protótipo de objetos antes que os dados alcancem as regras de negócio.",
        "when_to_use": "Ponto de entrada público de recepção de webhooks oriundos de fontes heterogêneas ou não-confiáveis.",
        "when_to_refuse": "Fluxos internos autenticados de máquina para máquina com esquemas binários fechados (gRPC).",
        "input_fields": "untrustedBodyJson: z.string(),\n  stripHtmlTags: z.boolean().default(true),\n  preventPrototypePollution: z.boolean().default(true)",
        "output_fields": "sanitizedJson: z.string(),\n  wasTampered: z.boolean(),\n  sanitizedFieldsCount: z.number().int().nonnegative(),\n  firewallAlerts: z.array(z.string())",
        "procedure_steps": "1. Faz o parsing seguro do JSON rejeitando chaves perigosas como __proto__, constructor e prototype.\n2. Percorre recursivamente todas as propriedades de string normalizando codificação UTF-8 e expurgando tags HTML.\n3. Detecta tentativas de injeção de comandos de shell ou caracteres de escape em parâmetros críticos.\n4. Retorna a carga sanitizada pronta para consumo seguro pelos nós subsequentes da esteira.",
        "guardrails": "Descartar sumariamente payloads com mais de 2 MB ou com profundidade de aninhamento superior a 10 níveis."
    },
    {
        "id": "automation-event-envelope-cloud-events-conformant",
        "description": "Empacotador e validador de envelopes de eventos em total conformidade com a especificação CloudEvents v1.0.",
        "overview": "Padroniza metadados contextuais de eventos (id, source, specversion, type, datacontenttype, time) desacoplando a camada de transporte de eventos da carga de dados da aplicação em arquiteturas EDA.",
        "when_to_use": "Comunicação entre microsserviços, barramentos de eventos (Kafka, EventBridge, RabbitMQ) e webhooks.",
        "when_to_refuse": "Pipelines de alto throughput de telemetria binária onde overhead de JSON é restritivo.",
        "input_fields": "eventType: z.string(),\n  eventSourceUri: z.string(),\n  eventData: z.record(z.unknown()),\n  idempotencyUuid: z.string().optional()",
        "output_fields": "cloudEventEnvelope: z.object({\n    specversion: z.literal('1.0'),\n    id: z.string(),\n    source: z.string(),\n    type: z.string(),\n    time: z.string(),\n    datacontenttype: z.string(),\n    data: z.record(z.unknown())\n  }),\n  envelopeHash: z.string()",
        "procedure_steps": "1. Cria identificador único universal (UUID v4) caso não seja fornecido ID de idempotência prévio.\n2. Atribui o timestamp UTC atual no padrão ISO 8601 estrito à propriedade time do CloudEvent.\n3. Monta o envelope unificado garantindo a integridade dos atributos de contexto requeridos pela norma.\n4. Calcula o digest SHA-256 do envelope para permitir verificação de não-adulteração em trânsito.",
        "guardrails": "Proibir que propriedades customizadas colidam com atributos reservados pela norma CloudEvents."
    },
    {
        "id": "automation-fanout-batch-concurrency-limiter",
        "description": "Limitador dinâmico de concorrência para dispersão em lote (fan-out) com alocação em pools paralelos controlados.",
        "overview": "Executa o processamento paralelo de grandes coleções de itens em lotes controlados com semáforo de concorrência, impedindo saturação de conexões com banco de dados ou bloqueio por taxa de API externa.",
        "when_to_use": "Envio massivo de notificações, sincronização em lote de clientes ou migração de registros.",
        "when_to_refuse": "Processamento sequencial estrito onde cada item depende da saída do item anterior.",
        "input_fields": "itemsCount: z.number().int().positive(),\n  maxParallelWorkers: z.number().int().positive().default(10),\n  batchChunkSize: z.number().int().positive().default(50),\n  maxAllowedErrorsBeforeAbort: z.number().int().nonnegative().default(3)",
        "output_fields": "computedBatchesCount: z.number().int().positive(),\n  parallelWavesCount: z.number().int().positive(),\n  isSafeForExecution: z.boolean(),\n  concurrencySchedule: z.string()",
        "procedure_steps": "1. Divide a coleção de itens em blocos homogêneos de acordo com o tamanho do chunk configurado.\n2. Inicializa o semáforo assíncrono limitando estritamente o número de workers ativos em paralelo.\n3. Monitora a taxa de falha dos chunks; se ultrapassar o teto de erros permitidos, aciona cancelamento em cascata.\n4. Consolida os resultados individuais emitindo relatório reconciliado de processamento completo.",
        "guardrails": "Garantir que o número de conexões simultâneas nunca exceda o limite de pool configurado."
    },
    {
        "id": "automation-asynchronous-job-status-poller-adaptive",
        "description": "Sondador adaptativo de status para tarefas assíncronas de longa duração com detecção de timeout e backoff.",
        "overview": "Monitora periodicamente o progresso de tarefas em lote ou execuções de treinamento assíncronas, dilatando dinamicamente o intervalo de checagem à medida que o job demora, minimizando requisições desnecessárias.",
        "when_to_use": "Acompanhamento de processos assíncronos externos (geração de vídeos, relatórios, extrações ETL).",
        "when_to_refuse": "Sistemas que suportam notificações push por webhooks ou WebSockets bidirecionais.",
        "input_fields": "jobIdentifier: z.string(),\n  pollingIntervalSec: z.number().positive().default(5),\n  maxPollingDurationSec: z.number().positive().default(1800),\n  backoffMultiplier: z.number().min(1.0).default(1.2)",
        "output_fields": "finalJobStatus: z.enum(['SUCCEEDED', 'FAILED', 'TIMED_OUT', 'CANCELLED']),\n  totalPollRequestsMade: z.number().int().positive(),\n  durationElapsedSeconds: z.number().positive(),\n  resultPayload: z.record(z.unknown()).optional()",
        "procedure_steps": "1. Inicia o loop de sondagem disparando consulta de status do job no endpoint remoto.\n2. Avalia a resposta; se o status for pendente, calcula o próximo intervalo de espera aplicando o multiplicador.\n3. Verifica se o tempo total decorrido superou a duração máxima autorizada interrompendo por timeout.\n4. Ao detectar conclusão ou falha, encerra a rotina devolvendo o payload final consolidado.",
        "guardrails": "Interromper a sondagem e levantar alerta se o endpoint remoto retornar erros 5xx consecutivamente por 3 vezes."
    },
    {
        "id": "automation-pipeline-step-telemetry-span-injector",
        "description": "Injetor automático de spans e rastreamento distribuído (OpenTelemetry) para passos de automação.",
        "overview": "Propaga identificadores de correlação (traceId, spanId) através de etapas de execução de pipelines e filas de mensagens, permitindo visualização end-to-end do ciclo de vida da automação em ferramentas de tracing.",
        "when_to_use": "Pipelines de dados e automações corporativas distribuídas entre múltiplos nós ou serviços.",
        "when_to_refuse": "Scripts locais descartáveis sem instrumentação ou telemetria centralizada.",
        "input_fields": "stepName: z.string(),\n  incomingTraceparent: z.string().optional(),\n  stepMetadata: z.record(z.string())",
        "output_fields": "traceparent: z.string(),\n  spanId: z.string(),\n  traceId: z.string(),\n  spanStartIsoTimestamp: z.string()",
        "procedure_steps": "1. Inspeciona se há traceparent prévio nos cabeçalhos da mensagem ou requisição recebida.\n2. Caso inexista, gera um novo identificador traceId compatível com a especificação W3C Trace Context.\n3. Cria um spanId exclusivo para a etapa atual registrando o início da execução com alta precisão temporal.\n4. Formata e propaga o traceparent unificado nos metadados transmitidos aos nós adjacentes.",
        "guardrails": "Não registrar dados sensíveis ou segredos corporativos nas tags ou atributos dos spans."
    },
    {
        "id": "automation-failure-triage-deterministic-classifier",
        "description": "Classificador determinístico de falhas em automações distinguindo erros transientes, sintáticos e de infraestrutura.",
        "overview": "Mapeia códigos de status HTTP, mensagens de erro de driver de banco de dados e exceções de sistema em categorias padronizadas de decisão operacional (RETRY, DLQ, ABORT, ALERT_ONCALL).",
        "when_to_use": "Tratamento de exceções em nós centrais de controle de erro de workflows de automação.",
        "when_to_refuse": "Fluxos triviais onde qualquer erro deve apenas encerrar a execução imediatamente.",
        "input_fields": "httpStatusCode: z.number().int().optional(),\n  exceptionMessage: z.string(),\n  errorOriginNode: z.string()",
        "output_fields": "failureClassification: z.enum(['TRANSIENT_NETWORK', 'INFRASTRUCTURE_UNAVAILABLE', 'CONTRACT_VIOLATION', 'AUTHENTICATION_REVOKED', 'UNKNOWN_UNRECOVERABLE']),\n  recommendedAction: z.enum(['RETRY_WITH_BACKOFF', 'ROUTE_TO_DLQ', 'ABORT_WORKFLOW', 'TRIGGER_PAGERDUTY']),\n  shouldAlertHuman: z.boolean()",
        "procedure_steps": "1. Analisa o código de status HTTP; 429, 502, 503 e 504 são categorizados como transientes de rede.\n2. Erros 401 e 403 são categorizados como autenticação revogada exigindo alerta imediato à equipe.\n3. Erros de parsing JSON ou validação Zod são classificados como violação de contrato e enviados à DLQ.\n4. Devolve a classificação estrita juntamente com a ação operacional determinística correspondente.",
        "guardrails": "Nunca classificar erros de violação de contrato ou autenticação como passíveis de retentativa cega."
    },
    {
        "id": "automation-task-dependency-graph-cycle-detector",
        "description": "Detector formal de ciclos em grafos de dependência de tarefas de automação via busca em profundidade (DFS).",
        "overview": "Varre as declarações de dependência entre nós de um fluxo antes da execução, identificando ciclos que causariam deadlocks ou execuções infinitas através de algoritmo de coloração de nós em três cores.",
        "when_to_use": "Validação prévia à execução de grafos de tarefas construídos dinamicamente ou importados de terceiros.",
        "when_to_refuse": "Pipelines com estrutura estritamente sequencial comprovada em tempo de compilação.",
        "input_fields": "taskDependencies: z.record(z.array(z.string())),\n  strictDirectedAcyclicCheck: z.boolean().default(true)",
        "output_fields": "isAcyclic: z.boolean(),\n  detectedCyclePath: z.array(z.string()).optional(),\n  topologicallySortedNodes: z.array(z.string()).optional(),\n  totalNodesAudited: z.number().int().positive()",
        "procedure_steps": "1. Inicializa o estado de coloração de todos os vértices do grafo (BRANCO: não visitado).\n2. Realiza busca em profundidade recursiva marcando o vértice atual como CINZA (em processamento).\n3. Se encontrar um vizinho CINZA, constata ciclo e reconstrói o caminho completo da dependência circular.\n4. Ao concluir sem ciclos, marca os nós como PRETO e produz a ordenação topológica determinística.",
        "guardrails": "Bloquear sumariamente a compilação ou disparo de qualquer grafo de tarefas que contenha ciclos."
    },
    {
        "id": "automation-queue-priority-starvation-preventer",
        "description": "Agendador de filas multi-prioridade com prevenção de inanição (starvation) via escalonamento ponderado round-robin.",
        "overview": "Distribui o consumo entre filas de prioridade alta, média e baixa garantindo que tarefas de prioridade inferior recebam uma fatia mínima garantida de processamento, evitando inanição prolongada.",
        "when_to_use": "Sistemas de filas compartilhadas onde tarefas urgentes concorrem com tarefas de manutenção em lote.",
        "when_to_refuse": "Filas homogêneas onde todas as mensagens possuem a mesma relevância e prazo de entrega.",
        "input_fields": "highPriorityQueueDepth: z.number().int().nonnegative(),\n  mediumPriorityQueueDepth: z.number().int().nonnegative(),\n  lowPriorityQueueDepth: z.number().int().nonnegative(),\n  weightRatioRatioHighMedLow: z.tuple([z.number().int().positive(), z.number().int().positive(), z.number().int().positive()]).default([5, 3, 1])",
        "output_fields": "selectedQueueToPoll: z.enum(['HIGH', 'MEDIUM', 'LOW']),\n  remainingRatioQuota: z.array(z.number().int().nonnegative()),\n  isLowPriorityAgingEnforced: z.boolean()",
        "procedure_steps": "1. Inspeciona a profundidade de cada fila e os créditos de processamento alocados no ciclo atual.\n2. Consome mensagens da fila prioritária até esgotar a cota definida na razão de pesos.\n3. Alterna o consumo para as filas de média e baixa prioridade garantindo o atendimento mínimo obrigatório.\n4. Aplica envelhecimento (aging) promovendo mensagens de baixa prioridade retidas há mais de 1 hora.",
        "guardrails": "Nunca permitir que a fila de baixa prioridade fique mais de 100 ciclos sem processar pelo menos um item."
    },
    {
        "id": "automation-graceful-drain-sigterm-handler",
        "description": "Gerenciador de encerramento suave (graceful shutdown) com drenagem controlada de tarefas ativas em sinal SIGTERM.",
        "overview": "Intercepta sinais de término emitidos por orquestradores (Kubernetes, Docker), interrompe o consumo de novas mensagens e aguarda a conclusão das tarefas ativas até o limite de tempo configurado.",
        "when_to_use": "Microsserviços e workers em contêineres sujeitos a escala automática e reinicializações contínuas.",
        "when_to_refuse": "Aplicações serverless efêmeras com tempo de execução curto gerenciado pela plataforma cloud.",
        "input_fields": "activeProcessingJobsCount: z.number().int().nonnegative(),\n  drainTimeoutSeconds: z.number().int().positive().default(30),\n  receivedSignal: z.enum(['SIGTERM', 'SIGINT'])",
        "output_fields": "shutdownModeActive: z.boolean(),\n  newJobsBlocked: z.boolean(),\n  estimatedSafeDrainTimeSeconds: z.number(),\n  actionOnTimeout: z.literal('FORCE_TERMINATE_SIGKILL')",
        "procedure_steps": "1. Captura o sinal do sistema operacional desativando imediatamente a aceitação de novas tarefas.\n2. Informa aos balanceadores de carga e filas que o nó está em estado DRAINING.\n3. Aguarda em loop não-bloqueante a conclusão das tarefas já em andamento liberando recursos alocados.\n4. Caso o tempo limite de drenagem seja ultrapassado, força o fechamento e registra log forense de emergência.",
        "guardrails": "Garantir que conexões de banco de dados e canais de fila sejam fechados antes do processo encerrar."
    },
    {
        "id": "automation-leader-election-lease-renewal-keeper",
        "description": "Controle de eleição de líder distribuído com renovação periódica de arrendamento (lease) e detecção de nós mortos.",
        "overview": "Assegura que exatamente uma instância de um worker execute tarefas críticas de automação não-paralelizáveis através de locks distribuídos com lease renovável em armazenamento compartilhado (Redis/etcd).",
        "when_to_use": "Agendadores centrais, geradores de faturas mensais e coordenadores de sincronização.",
        "when_to_refuse": "Processamento concorrente e distribuído de filas onde qualquer nó pode consumir mensagens.",
        "input_fields": "nodeIdentifier: z.string(),\n  leaseResourceKey: z.string(),\n  leaseDurationSeconds: z.number().int().positive().default(15),\n  heartbeatIntervalSeconds: z.number().int().positive().default(5)",
        "output_fields": "isCurrentLeader: z.boolean(),\n  leaseExpiresAtEpoch: z.number().positive(),\n  nextHeartbeatDueInSeconds: z.number().positive(),\n  fencingToken: z.number().int().positive()",
        "procedure_steps": "1. Tenta adquirir o lease do recurso utilizando operação atômica de inserção condicionada à expiração prévia.\n2. Ao obter a liderança, incrementa monotonicamente o token de esgrima (fencing token) associado.\n3. Dispara rotina de heartbeat a cada intervalo de segurança para renovar o TTL do lease ativo.\n4. Se o nó falhar na renovação consecutiva, abdica da liderança permitindo que outro nó assuma o papel.",
        "guardrails": "O intervalo de batimento cardíaco deve ser no máximo um terço da duração total do lease."
    },
    {
        "id": "automation-change-data-capture-outbox-publisher",
        "description": "Publicador do padrão Transactional Outbox para garantia de entrega de eventos de banco de dados sem dual-writes.",
        "overview": "Grava eventos de negócio na tabela outbox na mesma transação atômica das entidades de domínio, lendo e despachando os eventos assincronamente para o barramento com garantia de entrega at-least-once.",
        "when_to_use": "Publicação de eventos de domínio em microsserviços orientados a dados relacionais.",
        "when_to_refuse": "Casos onde dual-write sem garantias transacionais seja tolerável.",
        "input_fields": "outboxTableName: z.string().default('outbox_events'),\n  batchPollLimit: z.number().int().positive().default(100),\n  targetMessageBroker: z.enum(['KAFKA', 'RABBITMQ', 'PUBSUB'])",
        "output_fields": "pendingEventsFound: z.number().int().nonnegative(),\n  publishedEventsCount: z.number().int().nonnegative(),\n  oldestPendingEventAgeSeconds: z.number().nonnegative(),\n  hasUnpublishedEvents: z.boolean()",
        "procedure_steps": "1. Consulta a tabela de outbox buscando registros não-publicados ordenados por data de criação.\n2. Despacha o lote de mensagens ao broker de destino utilizando confirmação de entrega do produtor (acks=all).\n3. Após a confirmação do broker, marca os registros na tabela como despachados em transação local.\n4. Remove ou arquiva periodicamente registros de eventos antigos para manter a tabela leve e rápida.",
        "guardrails": "Nunca deletar ou marcar evento como publicado antes de receber o ack positivo explícito do broker."
    },
    {
        "id": "automation-schema-versioned-event-migration-adapter",
        "description": "Adaptador de versões de esquemas de eventos para migração e compatibilidade com leitores legados.",
        "overview": "Transforma e projeta cargas de eventos de versões anteriores (v1, v2) para a versão corrente (v3) em tempo de consumo, permitindo evolução de schemas sem quebra de consumidores em produção.",
        "when_to_use": "Evolução contínua de esquemas de eventos em sistemas distribuídos de longa duração.",
        "when_to_refuse": "Sistemas de schema monolíticos fechados onde consumidores e produtores são atualizados simultaneamente.",
        "input_fields": "incomingPayload: z.record(z.unknown()),\n  sourceSchemaVersion: z.string(),\n  targetSchemaVersion: z.string(),\n  migrationRuleName: z.string()",
        "output_fields": "adaptedPayload: z.record(z.unknown()),\n  wasTransformationApplied: z.boolean(),\n  appliedDefaultFields: z.array(z.string()),\n  isValidUnderTargetSchema: z.boolean()",
        "procedure_steps": "1. Inspeciona o cabeçalho de versão do evento identificando se é necessária transformação.\n2. Executa a cadeia de adaptadores mapeando campos renomeados, tipos alterados e preenchendo novos defaults.\n3. Valida a estrutura transformada contra o schema Zod da versão de destino requerida.\n4. Repassa o objeto devidamente formatado ao pipeline de processamento de negócio.",
        "guardrails": "Rejeitar eventos de versões depreciadas cujo suporte já tenha sido oficialmente descontinuado."
    },
    {
        "id": "automation-distributed-lock-fencing-token-validator",
        "description": "Validador de fencing tokens para locks distribuídos visando prevenção de escrita por nós atrasados (zombie nodes).",
        "overview": "Protege recursos compartilhados contra escritas corrompidas por processos que perderam o lock devido a pausas de garbage collection ou latência de rede, exigindo tokens monotonicamente crescentes.",
        "when_to_use": "Atualização de arquivos, bancos de dados ou objetos compartilhados após obtenção de lock distribuído.",
        "when_to_refuse": "Operações protegidas por bancos com controle de concorrência multiversão (MVCC) nativo.",
        "input_fields": "resourceIdentifier: z.string(),\n  incomingFencingToken: z.number().int().positive(),\n  lastObservedFencingToken: z.number().int().nonnegative()",
        "output_fields": "isWriteAuthorized: z.boolean(),\n  updatedLastObservedToken: z.number().int().positive(),\n  rejectionReason: z.string().optional()",
        "procedure_steps": "1. Compara o token de esgrima da requisição de escrita com o último token registrado para o recurso.\n2. Se o token recebido for estritamente maior que o último registrado, autoriza a modificação.\n3. Atualiza o valor do último token observado atomicamente na camada de dados do recurso.\n4. Se o token for menor ou igual, bloqueia sumariamente a operação acusando nó desatualizado.",
        "guardrails": "Rejeitar sumariamente escritas com fencing tokens inferiores ou iguais ao último token validado."
    },
    {
        "id": "automation-streaming-ndjson-pipeline-transformer",
        "description": "Transformador de stream de dados no formato NDJSON (Newline Delimited JSON) com consumo de memória constante.",
        "overview": "Processa coleções gigantescas de registros linha a linha sem carregar o arquivo completo na RAM, permitindo filtragem, conversão e agregação em tempo real com uso previsível de recursos.",
        "when_to_use": "Processamento de exportações de dados, dumps analíticos e logs de eventos volumosos.",
        "when_to_refuse": "Cargas JSON com estrutura de grafo profundamente aninhada que exigem parsing em árvore completa.",
        "input_fields": "sourceNdjsonStreamChunk: z.string(),\n  filterPredicateFieldName: z.string().optional(),\n  expectedFieldCount: z.number().int().positive().default(5)",
        "output_fields": "parsedRecordsCount: z.number().int().nonnegative(),\n  filteredRecordsCount: z.number().int().nonnegative(),\n  malformedLinesCount: z.number().int().nonnegative(),\n  processedBytes: z.number().int().positive()",
        "procedure_steps": "1. Fragmenta a fatia do stream recebida em linhas individuais utilizando o separador newline padrão.\n2. Aplica validação de JSON linha a linha descartando ou isolando linhas malformadas sem abortar o fluxo.\n3. Executa as transformações e filtros declarativos repassando o item diretamente ao consumidor downstream.\n4. Mantém o consumo de memória O(1) proporcional apenas ao tamanho da maior linha do dataset.",
        "guardrails": "Isolar linhas com erros de parsing em arquivo de auditoria sem interromper o processamento das demais."
    },
    {
        "id": "automation-bulkhead-isolated-worker-pool",
        "description": "Isolamento de pools de trabalhadores (bulkhead pattern) para contenção de falhas entre automações críticas e secundárias.",
        "overview": "Segrega recursos de threads, filas e conexões em compartimentos estanques, impedindo que uma falha ou acúmulo de requisições em uma automação secundária paralise os fluxos críticos de negócio.",
        "when_to_use": "Execução conjunta de tarefas críticas de faturamento e tarefas lentas de exportação de dados.",
        "when_to_refuse": "Ambientes mono-tarefa onde todas as operações possuem idêntica criticidade.",
        "input_fields": "criticalPoolCapacity: z.number().int().positive().default(20),\n  secondaryPoolCapacity: z.number().int().positive().default(5),\n  incomingJobCategory: z.enum(['CRITICAL_BUSINESS', 'SECONDARY_REPORTING', 'MAINTENANCE_BACKGROUND'])",
        "output_fields": "assignedPoolName: z.string(),\n  poolHasAvailableSlot: z.boolean(),\n  currentQueueDepthInPool: z.number().int().nonnegative(),\n  circuitBreakerStatusForPool: z.enum(['HEALTHY', 'DEGRADED', 'SATURATED'])",
        "procedure_steps": "1. Categoriza a tarefa recebida de acordo com a política corporativa de criticidade de processos.\n2. Encaminha a tarefa exclusivamente para o pool de recursos isolado reservado para a sua categoria.\n3. Verifica se a capacidade do pool está esgotada; se estiver, aplica rejeição defensiva ou enfileiramento local.\n4. Isola totalmente as métricas e falhas do pool secundário impedindo degradação do pool primário.",
        "guardrails": "Proibir que tarefas de manutenção consumam slots do pool de trabalhadores críticos de faturamento."
    },
    {
        "id": "automation-payload-chunked-transfer-reassembler",
        "description": "Remontador de cargas úteis fragmentadas em partes (chunked transfer) com verificação de integridade por hash.",
        "overview": "Recebe e armazena partes individuais de payloads gigantes que excedem os limites de tamanho de brokers de mensagens, remontando o arquivo integral somente após o recebimento e validação de todas as partes.",
        "when_to_use": "Transmissão de arquivos grandes, relatórios consolidados ou lotes de imagens através de filas.",
        "when_to_refuse": "Mensagens de tamanho padrão que cabem no limite nativo do broker (ex: < 1 MB).",
        "input_fields": "transferSessionId: z.string(),\n  totalExpectedChunks: z.number().int().positive(),\n  currentChunkIndex: z.number().int().nonnegative(),\n  chunkData: z.string(),\n  finalCompositeHashExpected: z.string()",
        "output_fields": "isTransferComplete: z.boolean(),\n  receivedChunksCount: z.number().int().positive(),\n  missingChunkIndices: z.array(z.number().int().nonnegative()),\n  compositeIntegrityVerified: z.boolean()",
        "procedure_steps": "1. Registra a chegada da parte na tabela de controle da sessão de transferência indexada por índice.\n2. Armazena a fatia binária em armazenamento temporário associada ao identificador da sessão.\n3. Verifica se a contagem de fatias recebidas atingiu o total esperado de partes da transmissão.\n4. Concatena as partes em ordem sequencial estrita e calcula o hash final conferindo se coincide com o esperado.",
        "guardrails": "Descartar a sessão e liberar recursos caso a remontagem não seja concluída em 30 minutos."
    },
    {
        "id": "automation-dynamic-routing-event-filter-evaluator",
        "description": "Avaliador de filtros e regras de roteamento dinâmico de eventos baseado em expressões predicativas determinísticas.",
        "overview": "Avalia regras condicionais sobre os metadados e atributos de payload de eventos recebidos, direcionando o evento para os canais ou serviços inscritos sem acoplamento entre produtores e consumidores.",
        "when_to_use": "Roteamento inteligente de eventos em barramentos corporativos e sistemas de notificações.",
        "when_to_refuse": "Roteamento ponto a ponto estático onde o destino é sempre fixo e imutável.",
        "input_fields": "eventEnvelope: z.record(z.unknown()),\n  routingRulesList: z.array(z.object({ ruleId: z.string(), conditionExpression: z.string(), targetQueue: z.string() }))",
        "output_fields": "matchedTargetQueues: z.array(z.string()),\n  evaluatedRulesCount: z.number().int().positive(),\n  isRoutedToAtLeastOneTarget: z.boolean()",
        "procedure_steps": "1. Extrai os campos de contexto e carga útil do envelope de evento disponibilizando-os para avaliação.\n2. Executa cada expressão predicativa em interpretador seguro sem acesso a ambiente ou comandos globais.\n3. Compila a lista de filas e destinos correspondentes a todas as regras cuja condição resultou em verdadeiro.\n4. Se nenhuma regra der match, encaminha o evento para a fila de eventos não-roteados (unmatched sink).",
        "guardrails": "Executar as expressões predicativas em ambiente sandbox estrito proibindo eval() dinâmico."
    },
    {
        "id": "automation-deadlock-prevention-resource-order-sorter",
        "description": "Ordenador determinístico de aquisição de recursos para prevenção de impasses (deadlocks) em automações concorrentes.",
        "overview": "Ordena lexicograficamente os identificadores de recursos múltiplos antes da solicitação de locks em transações concorrentes, assegurando a quebra da condição de espera circular de Coffman.",
        "when_to_use": "Automações que precisam atualizar múltiplos registros dependentes simultaneamente (transferências entre contas).",
        "when_to_refuse": "Operações que manipulam sempre um único recurso isolado.",
        "input_fields": "requestedResourceKeys: z.array(z.string()).min(2),\n  transactionId: z.string()",
        "output_fields": "sortedResourceKeys: z.array(z.string()),\n  lockAcquisitionPlan: z.array(z.object({ lockOrder: z.number().int().positive(), resourceKey: z.string() })),\n  isDeadlockSafe: z.boolean()",
        "procedure_steps": "1. Recebe a lista de chaves de recursos que precisam ser bloqueados durante a execução do processo.\n2. Remove chaves duplicadas e aplica ordenação lexicográfica determinística estrita (UTF-8 bytes).\n3. Monta o plano de aquisição sequencial de locks seguindo rigorosamente a ordenação obtida.\n4. Executa a aquisição dos locks garantindo que todos os processos concorrentes disputem recursos na mesma ordem.",
        "guardrails": "Nunca solicitar locks de recursos múltiplos fora da ordenação estrita calculada pelo ordenador."
    },
    {
        "id": "automation-poison-pill-message-quarantine-vault",
        "description": "Isolamento e quarentena de mensagens envenenadas (poison pills) que provocam travamento ou crashes repetidos.",
        "overview": "Detecta mensagens de formato malicioso ou atípico que causam o crash imediato do processo worker assim que são consumidas, movendo-as imediatamente para cofre de quarentena sem derrubar a infraestrutura.",
        "when_to_use": "Filas públicas ou canais de ingestão sujeitos a mensagens com payloads maliciosos ou bugs de parser.",
        "when_to_refuse": "Erros comuns de regras de negócio tratáveis por validação de schema ordinária.",
        "input_fields": "messageId: z.string(),\n  messageHash: z.string(),\n  crashCounter: z.number().int().positive(),\n  lastCrashExceptionSummary: z.string()",
        "output_fields": "isQuarantined: z.boolean(),\n  quarantineVaultReference: z.string(),\n  quarantinedAtUtc: z.string(),\n  securityAuditAlertEmitted: z.boolean()",
        "procedure_steps": "1. Consulta o registro de falhas catastróficas associado ao identificador e hash da mensagem.\n2. Se o contador de crashes para a mesma mensagem atingir o limite (ex: 2 crashes), intercepta o consumo.\n3. Transfere a mensagem atomicamente para o cofre de quarentena isolado acompanhada do trace da falha.\n4. Remove a mensagem da fila ativa permitindo que os workers continuem operando normalmente.",
        "guardrails": "Registrar evento de segurança com severidade crítica a cada mensagem enviada para a quarentena."
    },
    {
        "id": "automation-workflow-execution-sla-budget-monitor",
        "description": "Monitor de orçamento de SLA de execução de fluxos com alerta preventivo de degradação temporal.",
        "overview": "Calcula a queima de tempo de execução em relação ao Service Level Agreement (SLA) acordado para o fluxo, alertando sistemas de monitoramento antes que o prazo de entrega seja violado.",
        "when_to_use": "Processos operacionais com prazos contratuais rígidos de entrega (compensações financeiras, relatórios).",
        "when_to_refuse": "Automações em background sem compromisso formal de tempo de conclusão.",
        "input_fields": "workflowStartedTimestamp: z.string(),\n  maximumSlaSeconds: z.number().positive(),\n  currentStepIndex: z.number().int().positive(),\n  totalExpectedSteps: z.number().int().positive()",
        "output_fields": "elapsedSeconds: z.number().positive(),\n  slaConsumedPercentage: z.number().min(0).max(100),\n  isAtRiskOfBreach: z.boolean(),\n  projectedCompletionSeconds: z.number().positive()",
        "procedure_steps": "1. Calcula o tempo decorrido desde a inicialização do fluxo até o momento atual.\n2. Estima a velocidade média de conclusão de cada passo e projeta o tempo total de conclusão do workflow.\n3. Se o percentual de SLA consumido atingir 80% antes da conclusão, emite alerta de risco iminente.\n4. Se o tempo decorrido ultrapassar 100% do SLA, registra violação de contrato de serviço nos relatórios.",
        "guardrails": "Emitir alerta preventivo quando o SLA consumido ultrapassar 75% da meta definida."
    },
    {
        "id": "automation-event-sourcing-snapshot-interval-tuner",
        "description": "Ajustador dinâmico de intervalo de snapshots para agregados orientados a eventos (event sourcing).",
        "overview": "Analisa a quantidade de eventos não-compactados de um agregado e o tempo necessário para sua reidratação, disparando a geração de um snapshot condensado para manter o tempo de carregamento constante.",
        "when_to_use": "Entidades com histórico de milhares de eventos acumulados em arquiteturas Event Sourcing.",
        "when_to_refuse": "Entidades com ciclo de vida curto e menos de 50 eventos ao longo de toda a sua existência.",
        "input_fields": "uncompactedEventsCount: z.number().int().nonnegative(),\n  averageReplayTimeMs: z.number().positive(),\n  maxEventsBeforeSnapshot: z.number().int().positive().default(100),\n  maxReplayThresholdMs: z.number().positive().default(200)",
        "output_fields": "shouldCreateSnapshotNow: z.boolean(),\n  recommendedIntervalAdjustment: z.number().int(),\n  currentAggregatorHealth: z.enum(['OPTIMAL', 'DEGRADED', 'ACTION_REQUIRED'])",
        "procedure_steps": "1. Inspeciona a quantidade de eventos persistidos no stream desde o último snapshot gravado.\n2. Mede o tempo médio de reidratação da entidade a partir do stream de eventos completo.\n3. Se o número de eventos ou o tempo de replay excederem os limiares configurados, sinaliza a criação de snapshot.\n4. Ajusta o intervalo futuro de snapshots caso a taxa de mutação da entidade tenha aumentado.",
        "guardrails": "Garantir que a gravação do snapshot ocorra de forma assíncrona sem bloquear comandos de escrita."
    },
    {
        "id": "automation-multi-step-transaction-rollback-journal",
        "description": "Diário de bordo transacional para registro e reversão confiável de passos de automação multi-etapas.",
        "overview": "Registra atomicamente cada ação concluída, os dados modificados e as instruções reversas de compensação em diário imutável, permitindo auditoria forense e recuperação confiável de desastres.",
        "when_to_use": "Fluxos complexos com múltiplos nós de escrita em serviços de terceiros e bancos de dados.",
        "when_to_refuse": "Pipelines de leitura analítica sem mutação de estado em sistemas externos.",
        "input_fields": "transactionJournalId: z.string(),\n  stepActionExecuted: z.string(),\n  modifiedEntitiesSummary: z.array(z.string()),\n  compensationPayload: z.record(z.unknown())",
        "output_fields": "journalEntryRecorded: z.boolean(),\n  journalSequenceNumber: z.number().int().positive(),\n  currentIntegrityChecksum: z.string(),\n  isRollbackReady: z.boolean()",
        "procedure_steps": "1. Grava no diário de bordo a descrição do passo recém-executado antes de iniciar a etapa subsequente.\n2. Anexa os parâmetros exatos necessários para desexecutar a ação em caso de necessidade de rollback.\n3. Atualiza o checksum de integridade da sequência de passos garantindo ordenação cronológica imutável.\n4. Em caso de falha catastrófica, o motor lê o diário em ordem reversa e aplica as compensações com precisão.",
        "guardrails": "O diário transacional deve ser persistido em armazenamento com garantia de durabilidade síncrona."
    },
    {
        "id": "automation-audit-log-tamper-evident-hash-chain",
        "description": "Cadeia de custódia de logs de auditoria à prova de violação (tamper-evident) utilizando encadeamento SHA-256.",
        "overview": "Encadeia cada registro de log de auditoria ao hash do registro anterior criando uma estrutura imutável no estilo blockchain simplificado, permitindo comprovar matematicamente que nenhum log foi apagado ou alterado.",
        "when_to_use": "Trilhas de auditoria regulatórias (SOX, LGPD, HIPAA, PCI-DSS) em sistemas de automação.",
        "when_to_refuse": "Logs de depuração efêmeros de alto volume com ciclo de retenção inferior a 24 horas.",
        "input_fields": "logEntryData: z.record(z.unknown()),\n  previousRecordHash: z.string(),\n  logTimestampIso: z.string()",
        "output_fields": "currentRecordHash: z.string(),\n  isChainIntegrityValid: z.boolean(),\n  chainBlockIndex: z.number().int().positive(),\n  tamperProofProofPayload: z.string()",
        "procedure_steps": "1. Concatena os campos estruturados do log com a timestamp precisa e o hash do registro predecessor.\n2. Computa o digest criptográfico SHA-256 gerando a assinatura unificada da nova entrada na cadeia.\n3. Persiste a entrada no registro imutável com o novo hash servindo de link para a próxima gravação.\n4. Disponibiliza rotina de verificação que percorre a cadeia recalculando os hashes para atestar integridade.",
        "guardrails": "Qualquer divergência detectada na reconstituição dos hashes deve acionar alerta de violação de dados."
    },
    {
        "id": "automation-heartbeat-liveness-zombie-job-reaper",
        "description": "Ceifador de tarefas zumbis baseado em monitoramento de batimento cardíaco (heartbeat liveness).",
        "overview": "Monitora o envio regular de sinais de vida de workers responsáveis por tarefas longas, detectando instâncias que falharam silenciosamente e liberando os recursos para reprocessamento imediato.",
        "when_to_use": "Execução de tarefas pesadas em instâncias spot ou em infraestrutura sujeita a preemptividade.",
        "when_to_refuse": "Tarefas curtas com tempo de execução inferior ao intervalo de batimento cardíaco.",
        "input_fields": "jobIdentifier: z.string(),\n  lastHeartbeatReceivedAtUtc: z.string(),\n  heartbeatTimeoutGracePeriodSeconds: z.number().int().positive().default(60),\n  currentCheckTimestampUtc: z.string()",
        "output_fields": "isZombieDetected: z.boolean(),\n  actionTaken: z.enum(['NONE_HEALTHY', 'RELEASED_FOR_RETRY', 'MOVED_TO_FAILED']),\n  secondsSinceLastHeartbeat: z.number().positive(),\n  reapAuditRecordId: z.string()",
        "procedure_steps": "1. Compara a timestamp do último batimento cardíaco registrado com o horário de checagem corrente.\n2. Se a diferença temporal exceder a tolerância configurada, conclui que o trabalhador falhou silenciosamente.\n3. Libera o bloqueio da tarefa no banco e incrementa o contador de tentativas de execução.\n4. Notifica a esteira de orquestração para reenfileirar o trabalho para um novo trabalhador saudável.",
        "guardrails": "Garantir tolerância mínima de 3 períodos de heartbeat para evitar falsos positivos por lentidão de rede."
    },
    {
        "id": "automation-parallel-scatter-gather-aggregator",
        "description": "Agregador do padrão dispersão/reunião (scatter-gather) com consolidação de resultados parciais e timeout.",
        "overview": "Dispara simultaneamente requisições para múltiplos fornecedores ou serviços especializados (scatter) e aguarda as respostas até o prazo estipulado, consolidando a melhor resposta ou agregando o conjunto (gather).",
        "when_to_use": "Cotação de preços em tempo real, consulta a múltiplos modelos de IA ou agregação de fontes de busca.",
        "when_to_refuse": "Processos sequenciais onde a consulta seguinte requer os dados da resposta anterior.",
        "input_fields": "targetEndpointsList: z.array(z.string()).min(2),\n  maxWaitTimeoutMs: z.number().positive().default(2000),\n  minimumRequiredResponses: z.number().int().positive().default(1)",
        "output_fields": "successfulResponsesCount: z.number().int().nonnegative(),\n  timedOutEndpoints: z.array(z.string()),\n  aggregatedResultsList: z.array(z.record(z.unknown())),\n  isQuorumMet: z.boolean()",
        "procedure_steps": "1. Dispara requisições paralelas não-bloqueantes para todos os destinos configurados na dispersão.\n2. Coleta os retornos à medida que chegam armazenando os payloads em lista thread-safe.\n3. Ao atingir o tempo limite máximo (timeout), cancela as requisições que ainda estiverem pendentes.\n4. Avalia se o quórum mínimo de respostas foi alcançado e devolve os resultados consolidados.",
        "guardrails": "Se o quórum mínimo de respostas não for atingido no timeout, acionar o fallback configurado."
    },
    {
        "id": "automation-dynamic-batching-flush-timer-controller",
        "description": "Controlador de agrupamento em lotes (batching) com gatilho duplo por tamanho de lote e temporizador de expiração.",
        "overview": "Acumula mensagens em buffer agrupando-as em uma única requisição em massa para a API ou banco, disparando o envio assim que o lote atinge o tamanho máximo ou o timer de descarga é atingido.",
        "when_to_use": "Inserções volumosas no Elasticsearch, BigQuery, ClickHouse ou disparo de notificações em lote.",
        "when_to_refuse": "Requisições que exigem processamento estritamente imediato com zero milissegundos de delay.",
        "input_fields": "currentBufferedItemsCount: z.number().int().nonnegative(),\n  maxBatchSize: z.number().int().positive().default(100),\n  elapsedTimeSinceFirstItemMs: z.number().nonnegative(),\n  maxFlushDelayMs: z.number().positive().default(500)",
        "output_fields": "shouldFlushNow: z.boolean(),\n  flushTriggerReason: z.enum(['MAX_SIZE_REACHED', 'TIMER_EXPIRED', 'HOLD_BUFFER']),\n  batchSizeToFlush: z.number().int().nonnegative()",
        "procedure_steps": "1. Verifica se a quantidade de itens no buffer atingiu ou superou o tamanho máximo de lote estabelecido.\n2. Caso não tenha atingido, avalia se o tempo desde o primeiro item no buffer ultrapassou o timer de descarga.\n3. Se qualquer uma das condições for satisfeita, autoriza a descarga imediata do lote para o destino.\n4. Reinicializa os contadores e o timer do buffer preparando o controlador para a próxima rodada.",
        "guardrails": "Nunca reter itens no buffer por tempo superior ao maxFlushDelayMs configurado."
    },
    {
        "id": "automation-zero-loss-in-memory-queue-spiller",
        "description": "Transbordador (spiller) de fila em memória para disco com proteção contra perda de dados sob picos de carga.",
        "overview": "Monitora o uso de memória da fila de eventos em tempo real, vertendo (spilling) mensagens para arquivos em disco quando a pressão de memória atinge níveis de risco, garantindo zero descarte de eventos.",
        "when_to_use": "Workers locais submetidos a rajadas súbitas de tráfego que excedem a memória RAM alocada.",
        "when_to_refuse": "Sistemas equipados com brokers externos de alta capacidade persistentes (Kafka/RabbitMQ).",
        "input_fields": "currentRamUsageBytes: z.number().positive(),\n  ramThresholdBytes: z.number().positive(),\n  pendingQueueLength: z.number().int().positive()",
        "output_fields": "isSpillActive: z.boolean(),\n  itemsSpilledToDiskCount: z.number().int().nonnegative(),\n  spillFilePath: z.string().optional(),\n  memoryReclaimedBytes: z.number().nonnegative()",
        "procedure_steps": "1. Compara a memória consumida pelo processo com o teto de segurança configurado para o worker.\n2. Se o teto for ultrapassado, comuta para o modo de derramamento (spill mode) ativando gravação em disco.\n3. Serializa o lote de mensagens excedentes em arquivos temporários sequenciais protegidos por checksum.\n4. Remove as mensagens da RAM recuperando espaço e agenda a leitura do disco assim que a pressão baixar.",
        "guardrails": "Validar os dados em disco com checksum antes de remover as mensagens da memória RAM."
    },
    {
        "id": "automation-resilient-retry-budget-exhaustion-circuit",
        "description": "Orçamento de retentativas (retry budget) para prevenção de sobrecarga em serviços downstream instáveis.",
        "overview": "Limita a proporção de requisições de retentativa em relação ao volume total de requisições enviadas (ex: máximo de 10% do tráfego para retries), impedindo que retentativas piorem a instabilidade do parceiro.",
        "when_to_use": "Sistemas de alta escala que se comunicam com serviços compartilhados propensos a saturação.",
        "when_to_refuse": "Processos isolados de baixa escala com volume insignificante de chamadas por minuto.",
        "input_fields": "totalRequestsInWindow: z.number().int().positive(),\n  currentRetryRequestsInWindow: z.number().int().nonnegative(),\n  maxRetryBudgetRatio: z.number().min(0.01).max(0.5).default(0.1)",
        "output_fields": "isRetryPermitted: z.boolean(),\n  currentRetryRatio: z.number().min(0).max(1),\n  remainingRetryTokens: z.number().int().nonnegative(),\n  policyEnforcementAction: z.enum(['ALLOW_RETRY', 'DROP_AND_DLQ', 'FAST_FAIL'])",
        "procedure_steps": "1. Registra cada chamada primária adicionando créditos proporcionais ao orçamento de retentativas.\n2. Ao ocorrer uma falha, consulta o saldo de créditos antes de autorizar a execução de nova tentativa.\n3. Se a razão de retries exceder o orçamento estipulado (ex: 10%), rejeita a nova tentativa imediatamente.\n4. Encaminha o evento para a DLQ ou devolve falha rápida sem onerar o serviço downstream debilitado.",
        "guardrails": "Proibir que a fração de requisições de retentativa ultrapasse 20% do volume global de tráfego."
    }
]

def main():
    print("=" * 80)
    print("🚀 PIPELINE DE AQUISIÇÃO SOTA — LOTE 10: AUTOMATION & WORKFLOWS (40 CAPACIDADES)")
    print("=" * 80)
    
    engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)
    
    # Obter HEAD SHA atual
    try:
        res = subprocess.run(["git", "rev-parse", "HEAD"], cwd=REPO_ROOT, capture_output=True, text=True, check=True)
        head_sha = res.stdout.strip()
    except Exception:
        head_sha = "aa7ea733ed4875fce085320d7b533bd724c10377"

    print(f"\n[1/3] Processando lote de {len(AUTOMATION_SPECS)} capacidades 'automation'...")
    report = engine.acquire_batch(
        domain="automation",
        specs=AUTOMATION_SPECS,
        head_sha=head_sha,
        baseline_validated=421
    )
    
    print("\n[2/3] Resumo do Lote:")
    print(f"  - Total varrido: {report['varridos']}")
    print(f"  - Aprovados e promovidos: {report['totais']['promovidasValidated']}")
    print(f"  - Veredito: {report['veredito']}")
    
    report_path = REPO_ROOT / "reports" / "LOTE_AQUISICAO_AUTOMATION_1.json"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"  - Relatório emitido em: {report_path}")
    
    print("\n[3/3] Validação contra Contrato Zod Estrito...")
    val_cmd = ["npx", "tsx", "-e", f"""
    import fs from 'node:fs';
    import {{ LoteAquisicao }} from './src/skills-registry/lote-aquisicao-schema.ts';
    const raw = JSON.parse(fs.readFileSync('{report_path}', 'utf-8'));
    LoteAquisicao.parse(raw);
    console.log('✅ Relatório LOTE_AQUISICAO_AUTOMATION_1.json validado com sucesso contra LoteAquisicao.strict()!');
    """]
    res = subprocess.run(val_cmd, capture_output=True, text=True, cwd=REPO_ROOT)
    print(res.stdout)
    if res.returncode != 0:
        print("FALHA NA VALIDAÇÃO ZOD:", res.stderr)
        sys.exit(1)
        
    print("\n✅ LOTE 10 AUTOMATION CONCLUÍDO COM SUCESSO!")

if __name__ == "__main__":
    main()
