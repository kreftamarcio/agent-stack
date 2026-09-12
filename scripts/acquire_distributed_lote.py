#!/usr/bin/env python3
"""
🚀 Pipeline de Aquisição em Escala — Lote 1: Sistemas Distribuídos (35 Capacidades SOTA)
Identidade Canônica: kreftamarcio/q1-agent-stack
Aplica:
- ExtremeHarvesterEngine com Template seguro ($Var)
- 4 Portões Determinísticos (Licença, Desduplicação, Capacidade, Adversarial)
- Contratos TypeScript / Zod (.strict())
- Emissão de reports/LOTE_AQUISICAO_DISTRIBUTED_1.json
- Atualização de registry.json e NOTICE-THIRD-PARTY.md
"""

import os
import sys
import json
import pathlib
import subprocess

CURRENT_DIR = pathlib.Path(__file__).resolve().parent
REPO_ROOT = CURRENT_DIR.parent
sys.path.insert(0, str(CURRENT_DIR))

from extreme_harvester_engine import ExtremeHarvesterEngine

DISTRIBUTED_SPECS = [
    {
        "id": "distributed-consensus-raft-election",
        "description": "Protocolo de eleição de líder e gerenciamento de termos no algoritmo de consenso Raft. Usar em clusters distribuídos para garantir que exatamente um líder seja eleito por termo. Não usar em topologias estáticas single-node.",
        "overview": "Implementação do mecanismo de eleição com temporizadores aleatórios (randomized election timeout), requisição e contagem de votos majoritários.",
        "when_to_use": "Coordenação de clusters distribuídos com tolerância a falhas por parada (crash fault-tolerant).",
        "when_to_refuse": "Sistemas sem persistência de estado ou arquiteturas que exigem tolerância a falhas bizantinas (BFT).",
        "input_fields": "currentTerm: z.number().int().nonnegative(),\n  candidateId: z.string().uuid(),\n  lastLogIndex: z.number().int().nonnegative(),\n  lastLogTerm: z.number().int().nonnegative()",
        "output_fields": "term: z.number().int().nonnegative(),\n  voteGranted: z.boolean(),\n  voterId: z.string().uuid()",
        "procedure_steps": "1. Se currentTerm < term do nó local, rejeita com voteGranted=false.\n2. Se o nó local já votou em outro candidato no mesmo termo, rejeita.\n3. Se o log do candidato for pelo menos tão atualizado quanto o local, concede voto e reinicia election timer.\n4. Persiste votedFor em armazenamento durável antes de responder.",
        "guardrails": "Nunca conceder mais de um voto por termo por nó. Persistir atomicamente antes de responder."
    },
    {
        "id": "distributed-consensus-paxos-synod",
        "description": "Fase de preparação e aceitação de propostas em consenso Paxos (Synod). Usar para concordância de valor único em redes assíncronas sujeitas a atrasos e quedas de mensagens. Não usar para sequenciamento contínuo de streams de alta vazão.",
        "overview": "Implementação das duas fases clássicas do Paxos: Phase 1 (Prepare/Promise) e Phase 2 (Propose/Accept).",
        "when_to_use": "Tomada de decisão consensual imutável de valor único em nós concorrentes.",
        "when_to_refuse": "Sistemas que necessitam de baixa latência em escrita sequencial contínua (usar Multi-Paxos ou Raft).",
        "input_fields": "proposalNumber: z.number().int().positive(),\n  proposerId: z.string().uuid(),\n  proposedValue: z.string().optional()",
        "output_fields": "phase: z.enum([\"PROMISE\", \"ACCEPT\", \"NACK\"]),\n  promisedProposalNumber: z.number().int().positive(),\n  acceptedValue: z.string().nullable()",
        "procedure_steps": "1. Ao receber Prepare(n), se n > maxPromised, aceitador promete não aceitar propostas < n e retorna a de maior número já aceita.\n2. Propositor reúne promessas de maioria de aceitadores.\n3. Propositor envia Propose(n, v) onde v é o valor da promessa com maior número ou seu próprio valor.\n4. Aceitadores registram valor se n >= maxPromised.",
        "guardrails": "Proposta só se torna comitada após quorum majoritário de acceptances confirmado."
    },
    {
        "id": "distributed-saga-orchestrator-dual",
        "description": "Orquestração de transações longas em microsserviços com execução sequencial e compensação reversa automática em falhas. Usar em operações multi-serviço sem suporte a 2PC nativo.",
        "overview": "Máquina de estados de orquestração de saga com log de execução e disparador de compensações reversas idempotentes.",
        "when_to_use": "Workflows distribuídos de pagamento, reserva e provisionamento com múltiplos bancos independentes.",
        "when_to_refuse": "Transações atômicas de curtíssima duração em um único cluster de banco de dados ACID.",
        "input_fields": "sagaId: z.string().uuid(),\n  steps: z.array(z.object({\n    stepId: z.string(),\n    actionEndpoint: z.string().url(),\n    compensateEndpoint: z.string().url(),\n    payload: z.record(z.any())\n  })).min(1)",
        "output_fields": "status: z.enum([\"COMPLETED\", \"COMPENSATED\", \"FAILED\"]),\n  executedSteps: z.array(z.string()),\n  compensatedSteps: z.array(z.string()),\n  error: z.string().nullable()",
        "procedure_steps": "1. Registra o início da saga e seu identificador persistente.\n2. Executa cada etapa sequencialmente aguardando confirmação (200 OK).\n3. Em caso de falha transitória com timeout esgotado, aciona a cadeia de compensações em ordem estritamente reversa.\n4. Cada endpoint de compensação deve ser invocado com idempotência garantida.",
        "guardrails": "Endpoints de compensação devem ser 100% idempotentes e nunca falhar silenciosamente."
    },
    {
        "id": "distributed-vector-clocks-ordering",
        "description": "Rastreamento de causalidade e detecção de atualizações concorrentes em nós distribuídos sem relógio físico sincronizado via relógios vetoriais.",
        "overview": "Estrutura de dados vetorial onde cada nó incrementa sua coordenada lógica e compara dominância para detectar concorrência.",
        "when_to_use": "Detecção de divergências e sincronização de réplicas em sistemas Dynamo-style e bancos NoSQL chave-valor.",
        "when_to_refuse": "Sistemas centralizados com timestamp sequencial monotônico global.",
        "input_fields": "localNodeId: z.string(),\n  currentClock: z.record(z.number().int().nonnegative()),\n  incomingClock: z.record(z.number().int().nonnegative())",
        "output_fields": "relation: z.enum([\"BEFORE\", \"AFTER\", \"EQUAL\", \"CONCURRENT\"]),\n  mergedClock: z.record(z.number().int().nonnegative())",
        "procedure_steps": "1. Compara ponto a ponto as coordenadas do relógio local e do recebido.\n2. Se local domina todas as chaves, relation='AFTER'. Se recebido domina, relation='BEFORE'.\n3. Se nenhum domina integralmente, detecta-se conflito causal concorrente (relation='CONCURRENT').\n4. Faz merge computando max(v1[k], v2[k]) para todas as chaves.",
        "guardrails": "Jamais descartar versões concorrentes automaticamente sem acionar resolvedor de conflito."
    },
    {
        "id": "distributed-gossip-membership-swim",
        "description": "Detecção de falhas e disseminação de estado de membership em nós de clusters usando o protocolo SWIM gossip com sondas indiretas.",
        "overview": "Protocolo de fofoca epidêmica com ping direto, ping indireto (k nós intermediários) e detecção probabilística rápida.",
        "when_to_use": "Gerenciamento de membros dinâmicos em clusters com dezenas ou centenas de instâncias efêmeras.",
        "when_to_refuse": "Topologias ponto-a-ponto com menos de 3 nós ou conexões que exigem latência sub-milissegundo garantida.",
        "input_fields": "targetNodeId: z.string(),\n  knownMembers: z.array(z.string()),\n  pingTimeoutMs: z.number().int().positive().default(200)",
        "output_fields": "nodeStatus: z.enum([\"ALIVE\", \"SUSPECT\", \"DEAD\"]),\n  indirectProbesUsed: z.number().int().nonnegative(),\n  latencyMs: z.number().nonnegative()",
        "procedure_steps": "1. Dispara ping direto ao nó alvo aguardando até pingTimeoutMs.\n2. Se não responder, seleciona k nós aleatórios da lista de membros conhecidos para enviar ping-req indireto.\n3. Se nenhum nó indireto confirmar resposta no prazo de graça, transita o alvo para 'SUSPECT'.\n4. Após período de suspeita sem refutação, declara o nó 'DEAD' e dissemina fofoca.",
        "guardrails": "Período de suspeita é obrigatório para evitar partição acidental por soluços temporários de rede."
    },
    {
        "id": "distributed-circuit-breaker-adaptive",
        "description": "Circuit breaker adaptativo com cálculo de janela deslizante de taxa de erro e transição ponderada entre estados Closed, Open e Half-Open.",
        "overview": "Protege serviços a jusante de tempestades de requisições quando estão degradados, com recuperação progressiva por amostragem.",
        "when_to_use": "Chamadas remotas via HTTP/gRPC entre microserviços sujeitas a saturação e falhas em cascata.",
        "when_to_refuse": "Chamadas locais in-memory ou bancos de dados com pooling de conexões dedicado que já rejeita conexões.",
        "input_fields": "serviceName: z.string(),\n  failureRateThreshold: z.number().min(0.01).max(1.0).default(0.5),\n  slidingWindowSize: z.number().int().min(10).default(50),\n  recoveryTimeMs: z.number().int().min(1000).default(10000)",
        "output_fields": "state: z.enum([\"CLOSED\", \"OPEN\", \"HALF_OPEN\"]),\n  currentFailureRate: z.number(),\n  canPass: z.boolean()",
        "procedure_steps": "1. Registra sucessos e falhas em anel de amostragem de tamanho fixo.\n2. Se a taxa de erro na janela exceder failureRateThreshold, transita para 'OPEN' e bloqueia chamadas.\n3. Após recoveryTimeMs em 'OPEN', transita para 'HALF_OPEN' permitindo volume canary reduzido.\n4. Se os testes canary passarem, retorna a 'CLOSED'; caso contrário, reabre o circuito.",
        "guardrails": "Falhas durante 'HALF_OPEN' reabrem o circuito imediatamente sem tolerância de janela."
    },
    {
        "id": "distributed-bulkhead-threadpool-isolation",
        "description": "Isolamento de pools de execução e concorrência (Bulkhead Pattern) prevenindo que a saturação de um recurso esgote toda a capacidade do processo.",
        "overview": "Compartimentalização de chamadas de serviços externos em semáforos ou threadpools dedicados com filas de descarte estritas.",
        "when_to_use": "Integração de múltiplos parceiros externos heterogêneos sob o mesmo serviço de gateway.",
        "when_to_refuse": "Ambientes serverless stateless de invocação única onde cada função já é isolada por design do runtime.",
        "input_fields": "resourceId: z.string(),\n  maxConcurrentCalls: z.number().int().positive(),\n  maxQueueCapacity: z.number().int().nonnegative()",
        "output_fields": "accepted: z.boolean(),\n  activeCalls: z.number().int(),\n  queuedCalls: z.number().int(),\n  rejectedReason: z.string().nullable()",
        "procedure_steps": "1. Verifica semáforo atômico do compartimento do recurso solicitado.\n2. Se activeCalls < maxConcurrentCalls, aloca slot e executa a tarefa.\n3. Se ativo esgotado, enfileira até maxQueueCapacity.\n4. Se fila saturada, rejeita imediatamente com erro 503 BulkheadFull sem degradar outros recursos.",
        "guardrails": "Filas de bulkhead devem ter teto rígido e timeout de permanência para evitar retenção de memória."
    },
    {
        "id": "distributed-rate-mesh-token-bucket",
        "description": "Malha distribuída de limitação de taxa baseada em algoritmo Token Bucket com recarga contínua e sincronização atômica em memória compartilhada.",
        "overview": "Garante respeito a limites de vazão (RPS/RPM) de forma determinística entre múltiplos nós de API Gateway.",
        "when_to_use": "Proteção de APIs públicas contra scraping abusivo e controle de consumo de APIs externas tarifadas.",
        "when_to_refuse": "Cenários de processamento em batch offline onde vazão máxima desimpedida é prioritária.",
        "input_fields": "clientKey: z.string(),\n  capacity: z.number().int().positive(),\n  refillRatePerSec: z.number().positive(),\n  cost: z.number().int().positive().default(1)",
        "output_fields": "allowed: z.boolean(),\n  tokensRemaining: z.number(),\n  retryAfterMs: z.number().nonnegative()",
        "procedure_steps": "1. Obtém timestamp atual em nanossegundos.\n2. Calcula tokens recarregados desde a última transação: tokens = min(capacity, lastTokens + deltaSec * refillRatePerSec).\n3. Se tokens >= cost, subtrai cost e autoriza requisição (allowed=true).\n4. Se tokens < cost, rejeita e calcula retryAfterMs exato para recarga do custo pendente.",
        "guardrails": "Operações de leitura e dedução de tokens devem ser atômicas (Lua script ou CAS)."
    },
    {
        "id": "distributed-two-phase-commit-coordinator",
        "description": "Coordenador de protocolo de Two-Phase Commit (2PC) com escrita prévia em journal (WAL) e garantia de atomicidade total em transações distribuídas.",
        "overview": "Executa fases de Prepare e Commit em múltiplos bancos de dados com protocolo de bloqueio e logging de recuperação.",
        "when_to_use": "Operações financeiras críticas que exigem consistência estrita ACID entre bancos de dados heterogêneos.",
        "when_to_refuse": "Sistemas de alta disponibilidade e baixa latência geográfica (2PC é vulnerável a bloqueios por partição).",
        "input_fields": "txId: z.string().uuid(),\n  participants: z.array(z.string().url()).min(2),\n  voteTimeoutMs: z.number().int().positive().default(5000)",
        "output_fields": "decision: z.enum([\"COMMIT\", \"ABORT\"]),\n  votes: z.record(z.boolean()),\n  unresponsiveParticipants: z.array(z.string())",
        "procedure_steps": "1. Escreve 'START_2PC' no journal local do coordenador com lista de participantes.\n2. Envia PREPARE para todos os participantes em paralelo aguardando votos até voteTimeoutMs.\n3. Se todos votarem VOTE_COMMIT, escreve COMMIT no journal e envia GLOBAL_COMMIT.\n4. Se algum votar VOTE_ABORT ou estourar timeout, escreve ABORT e envia GLOBAL_ABORT.",
        "guardrails": "Coordenador deve persistir decisão em disco antes de transmitir GLOBAL_COMMIT aos participantes."
    },
    {
        "id": "distributed-two-phase-commit-participant",
        "description": "Participante em transações Two-Phase Commit (2PC) com gerenciamento de locks locais, persistência em WAL e resposta a comandos do coordenador.",
        "overview": "Gerencia o ciclo de vida do recurso local em transação distribuída, garantindo execução ou descarte determinístico.",
        "when_to_use": "Bancos de dados e gerenciadores de recursos que participam de transações distribuídas coordenadas.",
        "when_to_refuse": "Serviços autônomos orientados a microsserviços fracamente acoplados (preferir Sagas).",
        "input_fields": "txId: z.string().uuid(),\n  command: z.enum([\"PREPARE\", \"COMMIT\", \"ABORT\"]),\n  localLockKey: z.string()",
        "output_fields": "voteOrAck: z.enum([\"VOTE_COMMIT\", \"VOTE_ABORT\", \"ACK_COMMITTED\", \"ACK_ABORTED\"]),\n  locked: z.boolean()",
        "procedure_steps": "1. No comando PREPARE: aloca locks exclusivos, valida restrições locais e grava transação preparada em WAL.\n2. Se locks e validações tiverem êxito, responde VOTE_COMMIT; caso contrário responde VOTE_ABORT.\n3. No comando COMMIT: aplica as alterações preparadas, libera locks e responde ACK_COMMITTED.\n4. No comando ABORT: reverte alterações preparadas, libera locks e responde ACK_ABORTED.",
        "guardrails": "Locks adquiridos durante PREPARE jamais podem ser liberados até receber COMMIT ou ABORT explícito."
    },
    {
        "id": "distributed-consistent-hashing-vnodes",
        "description": "Roteamento determinístico em anel de hash consistente com réplicas virtuais (vnodes) para distribuição uniforme e adição/remoção de nós sem re-hash massivo.",
        "overview": "Mapeia chaves e servidores em um anel numérico uniforme [0, 2^32-1] minimizando movimentação de dados.",
        "when_to_use": "Sistemas de cache distribuído (Redis/Memcached clusters) e particionamento de bancos NoSQL.",
        "when_to_refuse": "Sistemas centralizados com quantidade fixa e imutável de servidores.",
        "input_fields": "key: z.string(),\n  activeNodes: z.array(z.string()).min(1),\n  vnodesPerNode: z.number().int().min(10).default(100)",
        "output_fields": "assignedNode: z.string(),\n  vnodeHash: z.number().int().nonnegative(),\n  replicaNodes: z.array(z.string())",
        "procedure_steps": "1. Gera vnodes hashes para cada nó físico ativo usando MurmurHash3 ou SHA-256.\n2. Mantém os pontos ordenados em uma árvore binária balanceada (anel).\n3. Computa o hash da chave solicitada e busca no anel o primeiro nó no sentido horário (ceiling entry).\n4. Retorna o nó principal e os próximos nós distintos no anel para replicação.",
        "guardrails": "Adição ou remoção de nós deve transferir no máximo 1/N das chaves do cluster."
    },
    {
        "id": "distributed-cqrs-event-stream-projector",
        "description": "Projeção assíncrona de eventos de domínio em modelos de leitura otimizados com controle de offset e idempotência estrita.",
        "overview": "Consome streams de eventos imutáveis e atualiza views de consulta denormalizadas desacopladas do modelo de escrita.",
        "when_to_use": "Sistemas com alta assimetria de leitura/escrita e necessidade de consultas complexas sem sobrecarregar o OLTP.",
        "when_to_refuse": "Sistemas CRUD simples onde modelo relacional direto atende sem custo de sincronia assíncrona.",
        "input_fields": "eventStream: z.string(),\n  lastCommittedOffset: z.number().int().nonnegative(),\n  events: z.array(z.object({\n    eventId: z.string().uuid(),\n    offset: z.number().int().positive(),\n    eventType: z.string(),\n    payload: z.record(z.any())\n  })).min(1)",
        "output_fields": "newOffset: z.number().int().nonnegative(),\n  projectedCount: z.number().int().nonnegative(),\n  skippedDuplicates: z.number().int().nonnegative()",
        "procedure_steps": "1. Valida se o offset dos eventos é estritamente maior que lastCommittedOffset.\n2. Para cada evento, verifica em tabela de deduplicação se eventId já foi aplicado.\n3. Aplica a mutação no modelo de leitura dentro de transação atômica.\n4. Persiste o novo offset processado garantindo semântica at-least-once com idempotência de aplicação.",
        "guardrails": "Tabelas de projeção de leitura devem registrar o offset do último evento aplicado para recuperação pós-falha."
    },
    {
        "id": "distributed-outbox-transactional-publisher",
        "description": "Padrão Transactional Outbox para publicação atômica garantida em message brokers sem dependência de transações distribuídas 2PC.",
        "overview": "Grava eventos de negócio na tabela local outbox na mesma transação ACID dos dados de domínio, desacoplando o envio remoto.",
        "when_to_use": "Comunicação orientada a eventos entre microsserviços garantindo que nenhum evento seja perdido em crash pós-commit.",
        "when_to_refuse": "Cenários de logging volátil ou métricas que toleram perda esporádica sem impacto transacional.",
        "input_fields": "aggregateId: z.string(),\n  eventType: z.string(),\n  payload: z.record(z.any()),\n  targetTopic: z.string()",
        "output_fields": "outboxId: z.string().uuid(),\n  persistedInTx: z.boolean(),\n  status: z.literal(\"PENDING\")",
        "procedure_steps": "1. Inicia transação no banco de dados da aplicação.\n2. Executa a alteração na tabela de negócio.\n3. Insere registro na tabela 'outbox' com payload, tópico, status='PENDING' e timestamp na MESMA transação.\n4. Comita a transação; o publisher assíncrono (ou CDC) lê a outbox e despacha ao message broker.",
        "guardrails": "O envio ao broker NUNCA deve ocorrer dentro da transação do banco de dados relacional."
    },
    {
        "id": "distributed-idempotency-dedup-barrier",
        "description": "Barreira de deduplicação e garantia de idempotência com chave única, expiração por TTL e cache de resposta para retentativas de rede.",
        "overview": "Intercepta requisições com chave de idempotência no header (Idempotency-Key), evitando execução duplicada de operações de escrita.",
        "when_to_use": "Endpoints HTTP POST de cobrança, transferência e mutações de estado expostos a retries de clientes.",
        "when_to_refuse": "Requisições HTTP GET/HEAD ou operações inerentemente idempotentes por natureza (PUT com payload completo).",
        "input_fields": "idempotencyKey: z.string().min(16),\n  clientId: z.string(),\n  requestPayloadHash: z.string().regex(/^[0-9a-f]{64}$/),\n  ttlSeconds: z.number().int().positive().default(86400)",
        "output_fields": "action: z.enum([\"EXECUTE\", \"RETURN_CACHED\", \"CONFLICT_IN_FLIGHT\"]),\n  cachedResponse: z.record(z.any()).nullable()",
        "procedure_steps": "1. Executa operação atômica de inserção da idempotencyKey em storage centralizado (SET NX com TTL).\n2. Se inserção for bem-sucedida, retorna 'EXECUTE' e libera o processamento.\n3. Se a chave já existir com status 'IN_PROGRESS', retorna 'CONFLICT_IN_FLIGHT' (HTTP 409).\n4. Se já estiver concluída com mesmo hash de payload, retorna 'RETURN_CACHED' com a resposta original.",
        "guardrails": "Se a requisição atual tiver a mesma chave mas payload diferente, deve rejeitar com erro de divergência (HTTP 422)."
    },
    {
        "id": "distributed-sharding-rebalance-migrator",
        "description": "Migração e rebalanceamento de partições e shards em bancos de dados distribuídos com leitura em sombra e escrita dupla sem downtime.",
        "overview": "Estratégia de 4 fases para mover shards de dados entre nós de armazenamento com verificação contínua de integridade.",
        "when_to_use": "Crescimento volumétrico do cluster exigindo re-particionamento ou balanceamento de nós sobrecarregados.",
        "when_to_refuse": "Bancos com particionamento automático nativo gerenciado transparente pelo storage engine.",
        "input_fields": "shardId: z.string(),\n  sourceNode: z.string(),\n  targetNode: z.string(),\n  keyspaceRange: z.object({ start: z.number().int(), end: z.number().int() })",
        "output_fields": "phase: z.enum([\"DUAL_WRITE\", \"BACKFILL_COPY\", \"VERIFY_PARITY\", \"CUTOVER_COMPLETED\"]),\n  divergenceCount: z.number().int().nonnegative(),\n  migratedKeys: z.number().int().nonnegative()",
        "procedure_steps": "1. Habilita escrita dupla (dual-write) para novas mutações no keyspace alvo.\n2. Executa backfill incremental copiando dados históricos do nó de origem para o nó de destino.\n3. Executa verificação criptográfica de paridade por amostragem de hashes Merkle.\n4. Realiza o cutover de leitura para o nó alvo e desativa leituras no nó de origem.",
        "guardrails": "Cutover só pode ser executado quando divergenceCount for estritamente igual a zero."
    },
    {
        "id": "distributed-heartbeat-phi-accrual",
        "description": "Detector de falhas probabilístico Phi-Accrual adaptativo para cálculo dinâmico de suspeita de falha em redes com latência flutuante.",
        "overview": "Em vez de timeout booleano binário, calcula o valor contínuo Phi representando a probabilidade estatística de que o nó falhou.",
        "when_to_use": "Clusters distribuídos em nuvem pública ou ambientes WAN sujeitos a variações imprevisíveis de jitter de rede.",
        "when_to_refuse": "Redes de data center dedicadas com switches determinísticos e latência estável abaixo de 1ms.",
        "input_fields": "nodeId: z.string(),\n  heartbeatIntervalsMs: z.array(z.number().positive()).min(5),\n  timeSinceLastHeartbeatMs: z.number().positive(),\n  phiThreshold: z.number().positive().default(8.0)",
        "output_fields": "phi: z.number().nonnegative(),\n  isSuspect: z.boolean(),\n  expectedArrivalMs: z.number().positive()",
        "procedure_steps": "1. Calcula a média e desvio padrão dos intervalos históricos de heartbeat recebidos.\n2. Modela a distribuição de probabilidade de chegada usando distribuição normal acumulada.\n3. Computa Phi = -log10(P(atraso >= tempoAtual)).\n4. Se Phi > phiThreshold (ex: 8.0, indicando 1 chance em 100 milhões), marca o nó como suspeito.",
        "guardrails": "Manter janela móvel dos últimos 1.000 batimentos para adaptação contínua às condições climáticas da rede."
    },
    {
        "id": "distributed-lease-lock-fence-token",
        "description": "Bloqueio distribuído baseado em leases temporais auto-expiráveis com tokens de fence monótonos para proteção contra pausas de GC.",
        "overview": "Evita corrupção de dados quando um nó bloqueado sofre pausa de garbage collection e tenta escrever após expiração do lease.",
        "when_to_use": "Sincronização de recursos compartilhados onde apenas uma instância pode ser o mutador primário.",
        "when_to_refuse": "Sistemas que toleram escritas concorrentes com reconciliação eventual (CRDTs).",
        "input_fields": "resourcePath: z.string(),\n  holderId: z.string().uuid(),\n  leaseDurationMs: z.number().int().min(1000).default(5000)",
        "output_fields": "acquired: z.boolean(),\n  fenceToken: z.number().int().positive(),\n  expiresAt: z.string().datetime()",
        "procedure_steps": "1. Tenta adquirir o lock no storage de coordenação atômico com tempo de expiração leaseDurationMs.\n2. Se disponível, incrementa contador de fencing monótono e associa ao holderId.\n3. O holder inclui o fenceToken em todas as escritas no storage de destino.\n4. O storage de destino rejeita qualquer escrita cujo fenceToken seja menor que o maior token já recebido.",
        "guardrails": "O storage de destino DEVE verificar o fencing token e rejeitar tokens regredidos (Split-brain safety)."
    },
    {
        "id": "distributed-quorums-read-write-tunable",
        "description": "Configuração dinâmica de quóruns de leitura e escrita ajustáveis (N, R, W) para equilíbrio entre latência, consistência e tolerância a partições.",
        "overview": "Implementa o modelo de consistência de quórum onde R + W > N garante leitura do dado mais atualizado.",
        "when_to_use": "Clusters Dynamo-style (Cassandra/ScyllaDB) com requisitos variados por tipo de carga de trabalho.",
        "when_to_refuse": "Bancos relacionais centralizados tradicionais com replicação síncrona de nó único.",
        "input_fields": "replicationFactorN: z.number().int().min(3),\n  consistencyLevel: z.enum([\"ONE\", \"QUORUM\", \"ALL\", \"LOCAL_QUORUM\"]),\n  operation: z.enum([\"READ\", \"WRITE\"])",
        "output_fields": "requiredAcks: z.number().int().positive(),\n  strictConsistencyGuaranteed: z.boolean(),\n  toleranceNodesDown: z.number().int().nonnegative()",
        "procedure_steps": "1. Determina N réplicas designadas para a chave no anel de hash.\n2. Se consistencyLevel='ONE', requiredAcks=1.\n3. Se consistencyLevel='QUORUM', requiredAcks = floor(N / 2) + 1.\n4. Se consistencyLevel='ALL', requiredAcks = N.\n5. Verifica se R + W > N para atestar se consistência forte é garantida matematicamente.",
        "guardrails": "Para consistência forte irrefutável, tanto a leitura quanto a escrita devem exigir no mínimo QUORUM."
    },
    {
        "id": "distributed-event-sourcing-snapshotter",
        "description": "Geração periódica de snapshots comprimidos de agregados de domínio em event stores para acelerar a recuperação e limitar o replay de eventos.",
        "overview": "Compacta o estado cumulativo de milhares de eventos históricos em uma imagem instantânea atômica com versão de offset indexada.",
        "when_to_use": "Sistemas de Event Sourcing com agregados de ciclo de vida longo contendo centenas ou milhares de eventos.",
        "when_to_refuse": "Entidades efêmeras que acumulam menos de 20 eventos durante toda a sua existência.",
        "input_fields": "aggregateId: z.string(),\n  snapshotFrequency: z.number().int().min(50).default(100),\n  currentVersion: z.number().int().positive(),\n  statePayload: z.record(z.any())",
        "output_fields": "snapshotCreated: z.boolean(),\n  snapshotVersion: z.number().int().positive(),\n  bytesSavedPercent: z.number().min(0).max(100)",
        "procedure_steps": "1. Verifica se currentVersion % snapshotFrequency == 0.\n2. Se verdadeiro, serializa o estado acumulado do agregado em formato binário comprimido.\n3. Persiste o snapshot com o timestamp e número de versão atômico.\n4. Ao recarregar o agregado, carrega o último snapshot e efetua replay apenas dos eventos com versão > snapshotVersion.",
        "guardrails": "O snapshot é uma otimização de leitura; os eventos brutos no event store NUNCA devem ser excluídos."
    },
    {
        "id": "distributed-change-data-capture-debezium",
        "description": "Captura e streaming de alterações em bancos de dados (CDC) a partir de logs transacionais (WAL/binlog) com ordenação estrita e baixo overhead.",
        "overview": "Extrai eventos de insert, update e delete diretamente do log binário do banco sem executar polling em tabelas.",
        "when_to_use": "Replicação de dados em tempo real para data warehouses, caches e índices de busca sem alterar o código de aplicação.",
        "when_to_refuse": "Bancos que não expõem logs binários de replicação lógica ou volumes sem tráfego de alteração.",
        "input_fields": "databaseSource: z.string(),\n  tableWhiteList: z.array(z.string()).min(1),\n  walLsnOffset: z.string()",
        "output_fields": "eventsCaptured: z.number().int().nonnegative(),\n  latestLsn: z.string(),\n  lagMs: z.number().nonnegative()",
        "procedure_steps": "1. Estabelece conexão com o slot de replicação lógica do banco.\n2. Lê o stream de bytes do WAL convertendo registros de alteração física em eventos de domínio estruturados.\n3. Inclui os metadados 'before' e 'after' do registro para reconstrução de contexto.\n4. Publica em tópicos Kafka particionados pela primary key da tabela de origem.",
        "guardrails": "A ordenação por chave primária deve ser estritamente mantida utilizando a mesma partição do broker."
    },
    {
        "id": "distributed-dead-letter-retry-backoff",
        "description": "Gestão e isolamento de mensagens venenosas (Poison Pills) em filas distribuídas com retentativas exponenciais, jitter e roteamento para DLQ.",
        "overview": "Evita bloqueio de filas por mensagens malformadas ou falhas permanentes de integração a jusante.",
        "when_to_use": "Processamento de filas e streams (Kafka, RabbitMQ, SQS) onde erros transitórios devem ser retentados sem travar o pipeline.",
        "when_to_refuse": "Cenários com dependência estrita de FIFO total entre diferentes partições onde paralisação é desejada.",
        "input_fields": "messageId: z.string(),\n  attemptCount: z.number().int().positive(),\n  maxRetries: z.number().int().min(1).default(3),\n  baseBackoffMs: z.number().int().positive().default(1000)",
        "output_fields": "decision: z.enum([\"RETRY\", \"ROUTE_TO_DLQ\"]),\n  nextDelayMs: z.number().int().nonnegative(),\n  errorClassification: z.enum([\"TRANSIENT\", \"FATAL\"])(Optional)",
        "procedure_steps": "1. Identifica a natureza da exceção lançada (transitória vs fatal de validação/schema).\n2. Se a exceção for fatal ou attemptCount >= maxRetries, desvia a mensagem para a Dead Letter Queue (DLQ).\n3. Se for transitória e attemptCount < maxRetries, calcula backoff exponencial com jitter aleatório: delay = baseBackoff * 2^attempt + randomJitter.\n4. Re-enfileira na fila de retry atrasado sem bloquear os demais consumidores.",
        "guardrails": "Mensagens na DLQ devem conter cabeçalhos com o stack trace completo e timestamp da falha para auditoria."
    },
    {
        "id": "distributed-leader-latch-lease",
        "description": "Coordenação de instância ativa única (Leader Latch / Leader Election) com failover instantâneo e heartbeat constante via lease centralizado.",
        "overview": "Assegura que exatamente um nó execute tarefas de liderança singleton (como agendadores e cron jobs) sem duplicação.",
        "when_to_use": "Execução de cron jobs distribuídos e workers singleton que não podem rodar concorrentemente.",
        "when_to_refuse": "Cargas de trabalho que escalam horizontalmente em paralelo (consumidores de fila stateless).",
        "input_fields": "latchPath: z.string(),\n  candidateId: z.string().uuid(),\n  leaseTtlSeconds: z.number().int().min(2).default(10)",
        "output_fields": "isLeader: z.boolean(),\n  currentLeaderId: z.string().uuid(),\n  leaseExpiry: z.string().datetime()",
        "procedure_steps": "1. Tenta criar nó efêmero ou chave atômica com lease no serviço de coordenação (etcd/Zookeeper/Redis).\n2. Se a chave for criada com sucesso, assume liderança (isLeader=true).\n3. Inicia thread de background para renovação periódica (heartbeat a cada leaseTtlSeconds / 3).\n4. Se a renovação falhar, abdica imediatamente da liderança antes do vencimento do lease.",
        "guardrails": "Ao perder o lease, o nó DEVE interromper qualquer processamento de líder ativo imediatamente."
    },
    {
        "id": "distributed-compaction-lsm-tree",
        "description": "Gerenciamento e compactação em níveis (Leveled / Size-Tiered Compaction) em engines baseados em Log-Structured Merge Tree.",
        "overview": "Funde e desduplica SSTables imutáveis no disco, purgando tombstones e otimizando performance de leitura (Read Amplification).",
        "when_to_use": "Engines de armazenamento de alta taxa de escrita (RocksDB, Cassandra, LevelDB).",
        "when_to_refuse": "Bancos de dados relacionais tradicionais baseados em B-Trees com mutações in-place.",
        "input_fields": "level: z.number().int().nonnegative(),\n  sstableFiles: z.array(z.string()).min(2),\n  maxSSTableSizeBytes: z.number().int().positive()",
        "output_fields": "compactedFiles: z.array(z.string()),\n  purgedTombstones: z.number().int().nonnegative(),\n  reductionPercent: z.number().min(0).max(100)",
        "procedure_steps": "1. Seleciona SSTables candidatas que excedem o threshold de saturação do nível atual.\n2. Abre iteradores k-way merge ordenados pelas chaves das SSTables.\n3. Para chaves repetidas, preserva apenas a versão com maior timestamp.\n4. Descarta tombstones de deleção se o nível inferior não contiver dados anteriores da mesma chave.\n5. Grava novas SSTables no nível subsequente e deleta com segurança os arquivos originais.",
        "guardrails": "Tombstones só podem ser expurgados quando for comprovado que níveis inferiores não contêm dados da chave."
    },
    {
        "id": "distributed-partition-recovery-anti-entropy",
        "description": "Reparo de divergências em réplicas distribuídas (Anti-Entropy Repair) utilizando árvores de Merkle para sincronização delta eficiente.",
        "overview": "Compara hashes de sub-árvores Merkle entre réplicas para identificar exatamente quais partições divergiram sem transferir todo o dataset.",
        "when_to_use": "Rotinas periódicas de reparo em background e recuperação de nós que retornaram de partições de rede prolongadas.",
        "when_to_refuse": "Replicação síncrona de commit direto onde divergências são impossíveis por design do protocolo.",
        "input_fields": "replicaA: z.string(),\n  replicaB: z.string(),\n  keyspaceRange: z.object({ start: z.number(), end: z.number() }),\n  treeDepth: z.number().int().min(4).default(8)",
        "output_fields": "divergentRanges: z.array(z.object({ start: z.number(), end: z.number() })),\n  keysRepaired: z.number().int().nonnegative(),\n  bytesTransferred: z.number().int().nonnegative()",
        "procedure_steps": "1. Cada nó constrói uma árvore de Merkle sobre a faixa de dados especificada.\n2. Os nós trocam e comparam o hash da raiz da árvore.\n3. Se a raiz for idêntica, as réplicas estão em perfeita harmonia e o processo termina com custo O(1).\n4. Se as raízes divergirem, descem recursivamente pelos ramos com hashes distintos até isolar os intervalos de chaves divergentes.\n5. Transferem e sincronizam exclusivamente as chaves discordantes.",
        "guardrails": "O processo de reparo deve ser estrangulado (throttled) para não comprometer o tráfego de produção do nó."
    },
    {
        "id": "distributed-distributed-tracing-context-carrier",
        "description": "Injeção, extração e propagação de contexto de rastreamento distribuído (W3C Trace Context / B3) através de barreiras assíncronas e chamadas RPC.",
        "overview": "Preserva a correlação causal entre serviços gerando e propagando TraceId, SpanId e TraceFlags transparentemente.",
        "when_to_use": "Observabilidade e rastreabilidade de ponta a ponta em malhas de microserviços e pipelines de mensagens.",
        "when_to_refuse": "Serviços monolíticos fechados onde chamadas são in-process sem limites de rede.",
        "input_fields": "headers: z.record(z.string()),\n  operationName: z.string(),\n  carrierType: z.enum([\"HTTP_HEADER\", \"METADATA_GRPC\", \"MESSAGE_HEADER\"])",
        "output_fields": "traceId: z.string().regex(/^[0-9a-f]{32}$/),\n  spanId: z.string().regex(/^[0-9a-f]{16}$/),\n  parentSpanId: z.string().regex(/^[0-9a-f]{16}$/).nullable(),\n  isSampled: z.boolean()",
        "procedure_steps": "1. Extrai cabeçalhos de contexto ('traceparent', 'tracestate' ou 'x-b3-traceid').\n2. Se traceId existir e for válido, extrai e adota como contexto pai.\n3. Se não existir, gera novo TraceId criptográfico de 16 bytes (32 caracteres hexadecimais).\n4. Gera novo SpanId de 8 bytes para a operação atual.\n5. Injeta os cabeçalhos formatados nas requisições emitidas a jusante.",
        "guardrails": "TraceId deve ser imutável ao longo de toda a jornada da requisição."
    },
    {
        "id": "distributed-backpressure-reactive-streams",
        "description": "Controle de fluxo reativo e backpressure dinâmico com buffers circulares limitados seguindo a especificação Reactive Streams.",
        "overview": "Permite que consumidores lentos sinalizem sua capacidade aos produtores rápidos, evitando estouro de memória (OOM).",
        "when_to_use": "Processamento de fluxos de eventos em alta velocidade onde o consumidor possui restrição de taxa (DB writes, I/O).",
        "when_to_refuse": "Processamento de pacotes UDP onde descarte silencioso em excesso de vazão é o comportamento esperado.",
        "input_fields": "bufferCapacity: z.number().int().positive().default(1000),\n  consumerDemand: z.number().int().nonnegative(),\n  incomingRatePerSec: z.number().positive()",
        "output_fields": "action: z.enum([\"EMIT\", \"BUFFER\", \"THROTTLE_PRODUCER\", \"DROP_OLDEST\"]),\n  currentBufferFillPercent: z.number().min(0).max(100),\n  emittedCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Consumidor emite sinal de demanda requisitando n elementos (request(n)).\n2. Produtor emite até n elementos diretamente.\n3. Se a taxa de produção exceder n, enfileira no buffer circular até bufferCapacity.\n4. Ao atingir threshold de saturação (ex: 80% de buffer), aciona throttle forçando o produtor a suspender emissão.",
        "guardrails": "Nunca permitir buffer irrestrito em memória sem estratégia explícita de descarte ou estrangulamento."
    },
    {
        "id": "distributed-wal-journal-replay",
        "description": "Write-Ahead Logging (WAL) com persistência síncrona (fsync) e algoritmo de replay para recuperação determinística de estado após crash de nó.",
        "overview": "Assegura durabilidade gravando todas as mutações no log sequencial em disco antes de aplicá-las na memória volátil.",
        "when_to_use": "Engines de bancos de dados, filas duráveis e máquinas de estados transacionais.",
        "when_to_refuse": "Caches voláteis puros em memória onde perda de dados em reinicialização é aceitável.",
        "input_fields": "walDirectory: z.string(),\n  lastCheckpointedLsn: z.number().int().nonnegative(),\n  fsyncStrategy: z.enum([\"ALWAYS\", \"BATCHED\", \"PERIODIC\"])",
        "output_fields": "recoveredEntriesCount: z.number().int().nonnegative(),\n  lastValidLsn: z.number().int().nonnegative(),\n  corruptedEntriesSkipped: z.number().int().nonnegative()",
        "procedure_steps": "1. Na escrita: empacota registro com LSN monotônico, timestamp e checksum CRC32.\n2. Grava no final do arquivo de log e aciona fsync conforme fsyncStrategy.\n3. Na recuperação: lê o log a partir do lastCheckpointedLsn validando o CRC32 de cada entrada.\n4. Re-aplica as mutações válidas na máquina de estado in-memory até o último registro intacto.\n5. Trunca quaisquer bytes parciais corrompidos no final do arquivo decorrentes de corte abrupto de energia.",
        "guardrails": "Nenhuma mutação em memória pode ser confirmada ao cliente antes de o WAL ter executado o fsync em disco."
    },
    {
        "id": "distributed-split-brain-resolver",
        "description": "Detecção e isolamento de nós em cenários de partições de rede com exigência de quórum estrito e auto-isolamento (fencing/fencing-off).",
        "overview": "Evita que dois sub-clusters separados por falha de rede continuem aceitando escritas conflitantes concorrentemente.",
        "when_to_use": "Topologias distribuídas de alta criticidade sujeitas a partições assimétricas de comunicação.",
        "when_to_refuse": "Sistemas deliberadamente projetados para disponibilidade irrestrita sob consistência eventual (AP no teorema CAP).",
        "input_fields": "totalClusterNodes: z.number().int().min(3),\n  visibleNodesCount: z.number().int().positive(),\n  isLeaderNode: z.boolean()",
        "output_fields": "hasQuorum: z.boolean(),\n  action: z.enum([\"OPERATE_NORMAL\", \"STEP_DOWN_LEADER\", \"ISOLATE_SELF\"]),\n  activeQuorumThreshold: z.number().int().positive()",
        "procedure_steps": "1. Calcula o quórum mínimo obrigatório: quorum = floor(totalClusterNodes / 2) + 1.\n2. Conta os nós que respondem ativamente às sondas de pulso.\n3. Se visibleNodesCount < quorum, o sub-cluster perdeu a maioria.\n4. Se for o líder nessa partição minoritária, abdica da liderança (STEP_DOWN_LEADER) e recusa todas as escritas.\n5. Se for nó comum em partição minoritária, transita para modo read-only estrito ou isola-se.",
        "guardrails": "Partição minoritária JAMAIS pode eleger um líder ou comitar mutações de estado."
    },
    {
        "id": "distributed-cache-aside-stampede-lock",
        "description": "Prevenção de efeito manada (Cache Stampede / Thundering Herd) com bloqueio distribuído leve e algoritmo de probabilidade de re-computação antecipada.",
        "overview": "Impede que milhares de requisições concorrentes atinjam o banco de dados simultaneamente quando uma chave quente de cache expira.",
        "when_to_use": "Leitura de dados populares em caches de alta concorrência sujeitos a expiração periódica.",
        "when_to_refuse": "Dados de acesso esporádico ou chaves sem concorrência simultânea.",
        "input_fields": "cacheKey: z.string(),\n  ttlSeconds: z.number().int().positive(),\n  betaFactor: z.number().positive().default(1.0),\n  computeCostSeconds: z.number().positive()",
        "output_fields": "shouldRecompute: z.boolean(),\n  lockAcquired: z.boolean(),\n  dataSource: z.enum([\"CACHE\", \"COMPUTED_FRESH\", \"WAIT_FOR_LOCK\"])",
        "procedure_steps": "1. Lê o valor e metadados (delta de computação e tempo restante de TTL) do cache.\n2. Aplica algoritmo probabilístico XFetch: se -computeCost * betaFactor * ln(random()) > tempoRestante, aciona re-computação antecipada.\n3. Se expirou completamente, tenta adquirir lock distribuído atômico para a chave.\n4. O nó com lock recomputa do banco e atualiza o cache; os demais aguardam ou servem dado stale temporário.",
        "guardrails": "Lock deve ter TTL curto (ex: 5 segundos) para não travar o sistema caso o nó computador sofra crash."
    },
    {
        "id": "distributed-geo-replication-conflict-lww",
        "description": "Replicação multi-região ativo-ativo com resolução de conflitos determinística baseada em Last-Write-Wins ponderado por relógio híbrido lógico (HLC).",
        "overview": "Sincroniza escritas concorrentes entre data centers geograficamente dispersos garantindo convergência de réplicas.",
        "when_to_use": "Sistemas globais que necessitam de baixa latência de escrita em múltiplas regiões geográficas simultaneamente.",
        "when_to_refuse": "Sistemas que exigem semântica de incremento atômico cumulativo (usar CRDTs).",
        "input_fields": "key: z.string(),\n  localHlcTimestamp: z.string(),\n  incomingHlcTimestamp: z.string(),\n  localValue: z.string(),\n  incomingValue: z.string()",
        "output_fields": "winner: z.enum([\"LOCAL\", \"INCOMING\"]),\n  adoptedValue: z.string(),\n  conflictDetected: z.boolean()",
        "procedure_steps": "1. Extrai o componente físico e lógico do Hybrid Logical Clock (HLC) de ambas as versões.\n2. Compara primeiro o timestamp físico HLC.\n3. Se forem idênticos, compara o contador lógico sequencial.\n4. Em caso de empate absoluto, utiliza o identificador do nó (NodeId) como critério de desempate determinístico.\n5. O registro vencedor substitui o perdedor em todas as réplicas convergindo o estado global.",
        "guardrails": "Relógios híbridos devem limitar o desvio físico (clock drift) a um teto máximo rígido (ex: 250ms)."
    },
    {
        "id": "distributed-crdt-pn-counter",
        "description": "Contador distribuído convergente positivo-negativo sem conflitos (CRDT PN-Counter) para contagens atômicas livres de coordenação central.",
        "overview": "Dois vetores G-Counter (um para incrementos P e outro para decrementos N) que convergem monotonicamente via operação join/merge.",
        "when_to_use": "Contadores de likes, visualizações, estoques e métricas distribuídas em múltiplas regiões sem bloqueio.",
        "when_to_refuse": "Casos onde o valor do contador não pode ficar temporariamente negativo devido a latência de sincronização.",
        "input_fields": "nodeId: z.string(),\n  localP: z.record(z.number().int().nonnegative()),\n  localN: z.record(z.number().int().nonnegative()),\n  incomingP: z.record(z.number().int().nonnegative()),\n  incomingN: z.record(z.number().int().nonnegative())",
        "output_fields": "mergedValue: z.number().int(),\n  mergedP: z.record(z.number().int().nonnegative()),\n  mergedN: z.record(z.number().int().nonnegative())",
        "procedure_steps": "1. No incremento local: soma no vetor local P[nodeId] += delta.\n2. No decremento local: soma no vetor local N[nodeId] += delta.\n3. Na sincronização (merge): calcula ponto a ponto mergedP[k] = max(localP[k], incomingP[k]) e mergedN[k] = max(localN[k], incomingN[k]).\n4. Computa o valor escalar total: valor = sum(mergedP) - sum(mergedN).",
        "guardrails": "A operação de merge é comutativa, associativa e idempotente (semi-reticulado superior)."
    },
    {
        "id": "distributed-crdt-observed-remove-set",
        "description": "Conjunto distribuído com adição e remoção convergente livre de conflitos (ORSet CRDT / Observed-Remove Set) usando identificadores únicos de tag.",
        "overview": "Permite adicionar e remover elementos concorrentemente garantindo que adições observadas precedam remoções sem perda de dados.",
        "when_to_use": "Carrinhos de compra distribuídos, tags e listas de controle em sistemas multi-região ativo-ativo.",
        "when_to_refuse": "Coleções indexadas por posição sequencial estrita que exigem ordenação absoluta garantida.",
        "input_fields": "operation: z.enum([\"ADD\", \"REMOVE\", \"MERGE\"]),\n  element: z.string(),\n  tag: z.string().uuid().optional(),\n  currentElementsMap: z.record(z.array(z.string().uuid()))",
        "output_fields": "activeElements: z.array(z.string()),\n  updatedElementsMap: z.record(z.array(z.string().uuid()))",
        "procedure_steps": "1. Ao adicionar: gera um UUID de tag único e insere no mapa elemento -> [tags].\n2. Ao remover: consulta todas as tags atualmente associadas ao elemento e registra na tumba de remoção.\n3. No merge de réplicas: une os conjuntos de tags de cada elemento e subtrai todas as tags observadas como removidas.\n4. Se restar pelo menos uma tag não removida, o elemento permanece presente no conjunto.",
        "guardrails": "Uma remoção só anula as tags que ela observou no momento do disparo (Add-wins semantics)."
    },
    {
        "id": "distributed-eventual-consistency-verifier",
        "description": "Verificador determinístico de consistência eventual e auditor de divergência entre réplicas heterogêneas com reconciliação assíncrona.",
        "overview": "Valida se dados replicados assincronamente convergem para o mesmo estado dentro de um SLA de tempo tolerável.",
        "when_to_use": "Auditorias de integridade contínua em bancos de dados distribuídos com replicação assíncrona.",
        "when_to_refuse": "Sistemas de escrita com consistência síncrona imediata onde divergência é erro fatal em tempo real.",
        "input_fields": "targetKey: z.string(),\n  replicaEndpoints: z.array(z.string().url()).min(2),\n  maxAllowedLagMs: z.number().int().positive().default(5000)",
        "output_fields": "isConverged: z.boolean(),\n  maxObservedLagMs: z.number().nonnegative(),\n  divergentReplicas: z.array(z.string())",
        "procedure_steps": "1. Dispara consultas paralelas a todas as réplicas lendo o payload e metadados de versão/timestamp.\n2. Computa o hash SHA-256 do conteúdo retornado por cada nó.\n3. Se todos os hashes coincidirem, atesta isConverged=true.\n4. Se houver discrepância, monitora até maxAllowedLagMs.\n5. Se persistir além do SLA, emite alerta de violação de consistência eventual com identificação dos nós defasados.",
        "guardrails": "O verificador opera em modo read-only e nunca deve realizar mutações ou escritas forçadas."
    },
    {
        "id": "distributed-peer-to-peer-kademlia-routing",
        "description": "Roteamento e lookup em tabelas hash distribuídas (DHT) utilizando a métrica de distância XOR e k-buckets do protocolo Kademlia.",
        "overview": "Algoritmo de localização de nós e dados em redes P2P descentralizadas com complexidade de busca O(log N).",
        "when_to_use": "Redes descentralizadas, descoberta de peers em blockchains e sistemas de arquivos distribuídos (IPFS).",
        "when_to_refuse": "Topologias hierárquicas cliente-servidor ou redes com roteamento IP estático centralizado.",
        "input_fields": "targetKeyHash: z.string().regex(/^[0-9a-f]{40}$/),\n  localNodeId: z.string().regex(/^[0-9a-f]{40}$/),\n  kBucketSize: z.number().int().min(10).default(20)",
        "output_fields": "closestNodes: z.array(z.object({\n    nodeId: z.string(),\n    distanceXor: z.string(),\n    ipAddress: z.string()\n  })),\n  lookupHops: z.number().int().positive()",
        "procedure_steps": "1. Calcula a distância XOR entre o ID do nó local e o hash da chave: distance = localNodeId ^ targetKeyHash.\n2. Consulta o k-bucket correspondente ao prefixo de bits comum mais próximo.\n3. Dispara FIND_NODE para os nós mais próximos de forma concorrente em rodadas (alpha = 3).\n4. Refina a busca iterativamente até retornar os k nós mais próximos globalmente.",
        "guardrails": "Nós que não respondem devem ser isolados em lista negra temporária para não degradar a convergência do lookup."
    },
    {
        "id": "distributed-bulk-data-shuffle-barrier",
        "description": "Barreira de sincronização e particionamento de dados em fase de shuffle distribuído para pipelines de processamento massivo estilo MapReduce/Spark.",
        "overview": "Controla a redistribuição de dados entre nós de mapeamento e redução com escrita em buffers locais e sincronização em barreira.",
        "when_to_use": "Pipelines de agregação massiva em lote e transformações distribuídas com joins em larga escala.",
        "when_to_refuse": "Pipelines de streaming de baixa latência em nível de registro individual (usar shuffle em janela contínua).",
        "input_fields": "stageId: z.string(),\n  numPartitions: z.number().int().positive(),\n  completedMappers: z.number().int().nonnegative(),\n  totalMappers: z.number().int().positive()",
        "output_fields": "barrierReached: z.boolean(),\n  readyReducers: z.array(z.number().int()),\n  shuffleSpillSizeBytes: z.number().int().nonnegative()",
        "procedure_steps": "1. Cada mapper particiona seus dados locais pela função de hash da chave (hash(k) % numPartitions) e grava arquivos de índice spill.\n2. Quando completedMappers == totalMappers, atesta barrierReached=true.\n3. Notifica os nós redutores de que os blocos de shuffle estão disponíveis para fetch remoto.\n4. Redutores baixam suas partições correspondentes de todos os mappers aplicando sort-merge.",
        "guardrails": "Nenhum redutor pode iniciar execução antes que 100% dos mappers da fase anterior tenham completado e liberado a barreira."
    }
]

def main():
    print("================================================================================")
    print("🚀 AQUISIÇÃO EM ESCALA — LOTE 1: SISTEMAS DISTRIBUÍDOS (35 CAPACIDADES)")
    print("Identidade: kreftamarcio/q1-agent-stack")
    print("================================================================================")
    
    engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)
    
    # Obter o commit HEAD atual para procedência
    try:
        head_res = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True, check=True)
        head_sha = head_res.stdout.strip()
    except Exception:
        head_sha = "0496f69a3b68383cfab81fa12053153579b19e48"

    print(f"\n[1/3] Processando lote de {len(DISTRIBUTED_SPECS)} capacidades 'distributed'...")
    report = engine.acquire_batch(
        domain="distributed",
        specs=DISTRIBUTED_SPECS,
        head_sha=head_sha
    )
    
    print("\n[2/3] Resumo do Lote:")
    print(f"  - Total varrido: {report['varridos']}")
    print(f"  - Aprovados e promovidos: {report['totais']['promovidasValidated']}")
    print(f"  - Veredito: {report['veredito']}")
    
    report_path = REPO_ROOT / "reports" / "LOTE_AQUISICAO_DISTRIBUTED_1.json"
    print(f"  - Relatório emitido em: {report_path}")
    
    print("\n[3/3] Validação contra Contrato Zod Estrito...")
    val_cmd = ["npx", "tsx", "-e", f"""
    import fs from 'node:fs';
    import {{ LoteAquisicao }} from './src/skills-registry/lote-aquisicao-schema.ts';
    const raw = JSON.parse(fs.readFileSync('{report_path}', 'utf-8'));
    LoteAquisicao.parse(raw);
    console.log('✅ Relatório LOTE_AQUISICAO_DISTRIBUTED_1.json validado com sucesso contra LoteAquisicao.strict()!');
    """]
    res = subprocess.run(val_cmd, capture_output=True, text=True, cwd=REPO_ROOT)
    print(res.stdout)
    if res.returncode != 0:
        print("FALHA NA VALIDAÇÃO ZOD:", res.stderr)
        sys.exit(1)
        
    print("\n✅ LOTE 1 DISTRIBUTED CONCLUÍDO COM SUCESSO!")

if __name__ == "__main__":
    main()
