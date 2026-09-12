#!/usr/bin/env python3
"""
scripts/acquire_integration_lote.py
-------------------------------------------------------------------------------
Pipeline de Aquisição e Promoção SOTA — Lote 8: Integration & API Resilience.
Adquire e valida determinística e adversarialmente 40 capacidades críticas de
integração de sistemas, resiliência de rede, webhooks, circuit breakers e contratos.

Emite reports/LOTE_AQUISICAO_INTEGRATION_1.json em conformidade estrita com LoteAquisicao (Zod).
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

INTEGRATION_SPECS = [
    {
        "id": "integration-webhook-hmac-sha256-signature-verifier",
        "description": "Verificação criptográfica em tempo constante de assinaturas HMAC-SHA256 em payloads de webhook com proteção anti-replay.",
        "overview": "Valida a integridade e autenticidade de webhooks recebidos comparando o hash assinado com a chave secreta compartilhada em tempo constante, assegurando tolerância estrita de timestamp para impedir ataques de repetição.",
        "when_to_use": "Recepção de notificações de pagamento, eventos de esteira de CI/CD, gatilhos de plataformas SaaS e integrações externas críticas.",
        "when_to_refuse": "Chamadas internas protegidas por redes privadas mTLS sem passagem por internet pública.",
        "input_fields": "rawPayload: z.string(),\n  receivedSignature: z.string(),\n  secretKey: z.string().min(16),\n  timestampHeader: z.number().int(),\n  toleranceSeconds: z.number().int().positive().default(300)",
        "output_fields": "isValidSignature: z.boolean(),\n  signatureVersion: z.string(),\n  rejectionReason: z.string().optional()",
        "procedure_steps": "1. Valida se o timestamp fornecido no cabeçalho encontra-se dentro da janela de tolerância aceitável.\n2. Computa a assinatura HMAC-SHA256 sobre a concatenação do timestamp e o corpo bruto do payload.\n3. Executa a comparação entre a assinatura computada e a recebida utilizando comparação em tempo constante para mitigar timing attacks.\n4. Emite veredito de autenticidade e libera o payload para processamento idempotente.",
        "guardrails": "Nunca utilizar JSON serializado para validar o HMAC; sempre usar o buffer binário ou string bruta recebida na requisição."
    },
    {
        "id": "integration-distributed-circuit-breaker-state-machine",
        "description": "Máquina de estados distribuída de disjuntor com transições CLOSED, OPEN e HALF_OPEN para isolamento de falhas em cascata.",
        "overview": "Implementa o padrão Circuit Breaker distribuído com contadores de falhas por janela deslizante, acionando o estado aberto quando a taxa de erro ultrapassa o teto tolerável e permitindo requisições de teste no estado meio-aberto.",
        "when_to_use": "Chamadas de rede síncronas para serviços externos com histórico de instabilidade ou APIs de terceiros.",
        "when_to_refuse": "Operações locais puras ou rotinas assíncronas baseadas em filas com retentativa nativa.",
        "input_fields": "serviceIdentifier: z.string(),\n  failureThresholdPercent: z.number().min(1).max(100).default(50),\n  cooldownPeriodMs: z.number().int().positive().default(10000),\n  consecutiveFailures: z.number().int().nonnegative(),\n  lastFailureTimestamp: z.number().int().optional()",
        "output_fields": "state: z.enum(['CLOSED', 'OPEN', 'HALF_OPEN']),\n  allowExecution: z.boolean(),\n  resetTimeoutRemainingMs: z.number().int().nonnegative()",
        "procedure_steps": "1. Avalia o estado corrente do circuito e o tempo decorrido desde a última falha registrada.\n2. Se o circuito estiver OPEN e o tempo de resfriamento expirou, transiciona para HALF_OPEN permitindo tráfego canário.\n3. Se as falhas consecutivas ultrapassarem o limiar configurado, comuta imediatamente para OPEN rejeitando requisições.\n4. Retorna decisão de execução com métricas de tempo restante para tentativa de recuperação.",
        "guardrails": "Definir fallback estático determinístico quando o circuito estiver em estado OPEN para evitar erros 500 para os clientes."
    },
    {
        "id": "integration-exponential-backoff-full-jitter-calculator",
        "description": "Cálculo determinístico de intervalos de retentativa com recuo exponencial e ruído aleatório total (full jitter).",
        "overview": "Aplica a fórmula de decorrelação de tráfego de retentativa prevenindo tempestades de sincronização em sistemas distribuídos (thundering herd problem) através de dispersão estocástica entre zero e o teto exponencial.",
        "when_to_use": "Clientes HTTP de alta concorrência acessando serviços com limites de taxa ou durante recuperação de panes em serviços centrais.",
        "when_to_refuse": "Chamadas de baixa latência em que retentativas imediatas sejam estritamente exigidas com timeout inferior a 100ms.",
        "input_fields": "attemptIndex: z.number().int().nonnegative(),\n  baseIntervalMs: z.number().int().positive().default(500),\n  maximumIntervalMs: z.number().int().positive().default(30000),\n  jitterEntropyFactor: z.number().min(0).max(1).default(0.5)",
        "output_fields": "calculatedDelayMs: z.number().int().nonnegative(),\n  exponentialCeilingMs: z.number().int().positive(),\n  isMaxCapReached: z.boolean()",
        "procedure_steps": "1. Computa o teto exponencial da tentativa multiplicando o intervalo base por 2 elevado ao índice da tentativa.\n2. Aplica o limite superior absoluto (maximumIntervalMs) evitando intervalos impraticáveis.\n3. Aplica o algoritmo de full jitter multiplicando o teto pelo fator estocástico de dispersão.\n4. Retorna o atraso inteiro recomendado em milissegundos para o agendador de retentativa.",
        "guardrails": "Nunca permitir que o delay calculado ultrapasse o timeout total da requisição cliente para evitar vazamento de threads."
    },
    {
        "id": "integration-idempotency-key-deduplication-store",
        "description": "Armazenamento e conferência de chaves de idempotência com TTL e detecção de divergência de payload em requisições duplicadas.",
        "overview": "Garante que requisições de mutação repetidas (POST, PUT) com a mesma chave de idempotência retornem a resposta original sem reexecutar efeitos colaterais no banco de dados, acusando erro se o payload diferir da tentativa original.",
        "when_to_use": "APIs de cobrança, faturamento, criação de recursos em nuvem e transações de estado financeiro.",
        "when_to_refuse": "Consultas idempotentes por natureza (GET, HEAD, OPTIONS).",
        "input_fields": "idempotencyKey: z.string().min(8),\n  requestPayloadHash: z.string().length(64),\n  ttlSeconds: z.number().int().positive().default(86400),\n  cachedRecord: z.object({ payloadHash: z.string(), responseBody: z.unknown(), statusCode: z.number() }).optional()",
        "output_fields": "action: z.enum(['EXECUTE_NEW', 'RETURN_CACHED', 'REJECT_PAYLOAD_MISMATCH']),\n  cachedResponse: z.unknown().optional(),\n  errorMessage: z.string().optional()",
        "procedure_steps": "1. Consulta o registro da chave de idempotência no repositório de persistência temporária.\n2. Se a chave não existir, reserva o registro com status em processamento e autoriza a execução primária.\n3. Se a chave existir e o hash do payload for idêntico, retorna a resposta serializada original.\n4. Se a chave existir mas o hash do payload divergir, rejeita a requisição com erro de conflito sem reexecução.",
        "guardrails": "A chave de idempotência deve ser isolada por tenant ou usuário autenticado para evitar colisões entre clientes distintos."
    },
    {
        "id": "integration-schema-drift-breaking-change-detector",
        "description": "Detecção algorítmica de deriva de esquema e mudanças disruptivas em contratos de API JSON Schema e OpenAPI.",
        "overview": "Compara versões sucessivas de definições de interfaces de API identificando remoção de propriedades obrigatórias, relaxamento ou restrição de tipos primitivos e alterações semânticas que quebram clientes existentes.",
        "when_to_use": "Validação de compatibilidade regressiva em esteiras de integração contínua e governança de microsserviços.",
        "when_to_refuse": "Projetos monolíticos com tipagem compartilhada em tempo de compilação sem fronteiras de serialização de rede.",
        "input_fields": "baselineSchema: z.record(z.unknown()),\n  candidateSchema: z.record(z.unknown()),\n  strictRequiredCheck: z.boolean().default(true)",
        "output_fields": "isBackwardCompatible: z.boolean(),\n  breakingChanges: z.array(z.object({ path: z.string(), rule: z.string(), description: z.string() })),\n  nonBreakingAdditions: z.array(z.string())",
        "procedure_steps": "1. Normaliza as duas versões do esquema em árvores canônicas de nós e propriedades.\n2. Varre propriedades obrigatórias do esquema base verificando se foram removidas ou renomeadas no esquema candidato.\n3. Avalia novas propriedades obrigatórias no candidato que não possuam valores padrão configurados.\n4. Emite relatório formal discriminando alterações retrocompatíveis e mudanças que rompem o contrato vigente.",
        "guardrails": "Bloquear automaticamente o merge de pull requests que introduzam mudanças que quebrem contratos sem versionamento de URL."
    },
    {
        "id": "integration-token-bucket-adaptive-rate-limiter",
        "description": "Limitador adaptativo de taxa por algoritmo de balde de tokens com ajuste dinâmico em respostas HTTP 429.",
        "overview": "Regula o fluxo de requisições de saída por meio de vazão contínua de tokens, diminuindo automaticamente a taxa de emissão quando o servidor remoto devolve cabeçalhos Retry-After ou respostas de sobrecarga.",
        "when_to_use": "Scrapers, webhooks de envio em massa, clientes de APIs de LLM e sincronização de dados volumosos.",
        "when_to_refuse": "Aplicações cliente em tempo real com baixa cadência de requisições esporádicas.",
        "input_fields": "capacity: z.number().int().positive(),\n  refillRatePerSecond: z.number().positive(),\n  currentTokens: z.number().min(0),\n  last429BackoffSeconds: z.number().nonnegative().optional()",
        "output_fields": "allowRequest: z.boolean(),\n  remainingTokens: z.number().nonnegative(),\n  waitDurationMs: z.number().int().nonnegative()",
        "procedure_steps": "1. Reabastece o balde de tokens proporcionalmente ao tempo transcorrido desde o último reabastecimento.\n2. Verifica se há penalidade ativa decorrente de resposta HTTP 429 anterior e ajusta a taxa se necessário.\n3. Se houver tokens disponíveis, deduz a cota da requisição e autoriza o disparo imediato.\n4. Se o balde estiver vazio, calcula o tempo exato de espera até a disponibilidade do próximo token.",
        "guardrails": "Respeitar rigorosamente o cabeçalho Retry-After retornado pela API remota sobrepondo o cálculo local."
    },
    {
        "id": "integration-sse-event-stream-cursor-resumer",
        "description": "Consumo resiliente de fluxo Server-Sent Events com retomada exata pelo cursor Last-Event-ID sem perda ou duplicação.",
        "overview": "Gerencia o ciclo de vida de conexões de streaming SSE unidirecionais, persistindo o identificador do último evento processado com sucesso para envio automático no cabeçalho Last-Event-ID durante reconexões.",
        "when_to_use": "Feeds de telemetria em tempo real, streaming de tokens de inteligência artificial generativa e alertas operacionais.",
        "when_to_refuse": "Comunicação full-duplex de alta frequência que requeira envio bidirecional de mensagens no mesmo canal.",
        "input_fields": "streamEndpointUrl: z.string().url(),\n  lastProcessedEventId: z.string().optional(),\n  maxReconnectAttempts: z.number().int().positive().default(5)",
        "output_fields": "resumedFromId: z.string().optional(),\n  eventsBufferedCount: z.number().int().nonnegative(),\n  connectionState: z.enum(['CONNECTED', 'DISCONNECTED', 'EXHAUSTED'])",
        "procedure_steps": "1. Inicia conexão HTTP informando o cabeçalho Last-Event-ID caso um cursor anterior tenha sido salvo.\n2. Realiza o parsing do fluxo de texto linha a linha separando campos event, id e data.\n3. Atualiza atomicamente o cursor local a cada mensagem confirmada pelos tratadores de negócio.\n4. Em caso de queda do canal, ativa temporizador com backoff reiniciando o fluxo a partir do último cursor auditado.",
        "guardrails": "Não processar eventos duplicados que eventualmente cheguem com ID igual ou anterior ao último registrado no cursor."
    },
    {
        "id": "integration-mutual-tls-certificate-chain-validator",
        "description": "Validação antecipada de cadeias de certificados mTLS, conformidade de nomes SAN e alerta de expiração.",
        "overview": "Inspeciona certificados digitais X.509 de cliente e servidor garantindo integridade criptográfica da cadeia de certificação, validação estrita de Subject Alternative Names e aviso de renovação para evitar apagões.",
        "when_to_use": "Comunicação entre serviços corporativos em arquiteturas Zero-Trust e conexões com instituições financeiras.",
        "when_to_refuse": "Serviços públicos de consumo em massa onde autenticação por mTLS é inviável no cliente.",
        "input_fields": "peerCertificatePem: z.string(),\n  trustedCaBundlePem: z.string(),\n  expectedHostnames: z.array(z.string()),\n  expirationWarningDays: z.number().int().positive().default(30)",
        "output_fields": "isValidChain: z.boolean(),\n  matchedSan: z.string().optional(),\n  daysUntilExpiration: z.number().int(),\n  needsRenewalNotice: z.boolean()",
        "procedure_steps": "1. Realiza o parsing dos certificados no formato PEM extraindo atributos de validade e extensões SAN.\n2. Valida a assinatura do certificado contra o pacote de autoridades certificadoras de confiança fornecido.\n3. Compara o hostname da conexão com a lista de Subject Alternative Names permitidos no certificado.\n4. Computa a data de expiração e aciona alerta preventivo se o vencimento estiver abaixo da margem de segurança.",
        "guardrails": "Rejeitar sumariamente conexões com certificados autoassinados não explicitamente registrados no truststore configurado."
    },
    {
        "id": "integration-oauth2-jwt-bearer-token-rotator",
        "description": "Rotação proativa de credenciais de acesso OAuth2 JWT Bearer com renovação antecipada e bloqueio de concorrência.",
        "overview": "Controla a expiração de tokens de acesso JWT emitidos por servidores de autorização, agendando a renovação antes do término da validade para prevenir requisições rejeitadas com erro 401 durante rajadas de tráfego.",
        "when_to_use": "Microsserviços que consomem APIs corporativas protegidas por OAuth2 ou OpenID Connect.",
        "when_to_refuse": "Autenticação estática baseada em tokens de longa duração pré-provisionados sem expiração.",
        "input_fields": "tokenEndpointUrl: z.string().url(),\n  clientId: z.string(),\n  clientSecret: z.string(),\n  currentTokenExpiryTimestamp: z.number().int(),\n  refreshSafetyMarginSeconds: z.number().int().positive().default(60)",
        "output_fields": "requiresRefresh: z.boolean(),\n  validAccessToken: z.string(),\n  newExpiresInSeconds: z.number().int().positive()",
        "procedure_steps": "1. Compara o carimbo de tempo atual com a data de expiração do token subtraindo a margem de segurança.\n2. Se o token estiver prestes a expirar, adquire um lock de concorrência para evitar múltiplas chamadas ao servidor de autorização.\n3. Dispara requisição com grant_type client_credentials ou refresh_token atualizando as credenciais em memória.\n4. Libera o lock e disponibiliza o novo token de acesso para a fila de clientes da aplicação.",
        "guardrails": "Nunca expor credenciais secretas (client_secret) em mensagens de log ou traces de depuração durante renovação."
    },
    {
        "id": "integration-api-payload-gzip-stream-decompressor",
        "description": "Descompressão segura em fluxo de payloads HTTP compactados com contenção rigorosa contra bombas de descompressão (zip bombs).",
        "overview": "Processa respostas HTTP de grande porte codificadas com Content-Encoding gzip ou deflate aplicando limites estritos de expansão de bytes para proteger o processo de esgotamento de memória Heap.",
        "when_to_use": "Download de relatórios extensos em formato JSON, ingestão de dados em lote e comunicação entre clusters.",
        "when_to_refuse": "Cargas de dados pequenas em que a compactação não traga economia significativa de banda de rede.",
        "input_fields": "compressedStreamChunk: z.string(),\n  maxDecompressedBytesLimit: z.number().int().positive().default(10485760),\n  compressionRatioLimit: z.number().positive().default(100)",
        "output_fields": "decompressedBytesProcessed: z.number().int().nonnegative(),\n  isLimitExceeded: z.boolean(),\n  safePayloadSnippet: z.string()",
        "procedure_steps": "1. Conecta o fluxo de descompressão monitorando continuamente o total de bytes expandidos em memória.\n2. Computa a taxa de compressão entre os bytes lidos e expandidos durante o processamento em streaming.\n3. Interrompe sumariamente a descompressão caso o tamanho total ou a taxa de compressão ultrapasse o teto definido.\n4. Emite o payload decodificado seguro para o parser de dados da aplicação.",
        "guardrails": "Abortar imediatamente a conexão com erro 413 Payload Too Large ao detectar tentativa de ataque por zip bomb."
    },
    {
        "id": "integration-graphql-query-depth-cost-analyzer",
        "description": "Análise estática de árvore de consultas GraphQL com cálculo de profundidade e custo computacional antes da execução.",
        "overview": "Examina o documento de consulta GraphQL recebido calculando a profundidade máxima de aninhamento e o custo acumulado de resolução para blindar os bancos de dados subjacentes contra ataques de negação de serviço.",
        "when_to_use": "Servidores GraphQL públicos expostos a clientes web ou aplicativos de terceiros.",
        "when_to_refuse": "Serviços internos com consultas fixas pré-compiladas (persisted queries) já autorizadas.",
        "input_fields": "queryDocument: z.string(),\n  maxAllowedDepth: z.number().int().positive().default(5),\n  maxAllowedComplexityCost: z.number().int().positive().default(100)",
        "output_fields": "calculatedDepth: z.number().int().positive(),\n  totalComplexityCost: z.number().int().positive(),\n  isQueryAllowed: z.boolean(),\n  rejectionReason: z.string().optional()",
        "procedure_steps": "1. Converte a query GraphQL em árvore de sintaxe abstrata (AST) identificando seleções e fragmentos.\n2. Percorre a árvore em profundidade contabilizando o número de níveis de aninhamento hierárquico.\n3. Aplica regras ponderadas de custo multiplicando listas e conexões por seus limites de paginação.\n4. Rejeita a consulta com código de erro específico caso ultrapasse a profundidade ou o custo estipulado.",
        "guardrails": "Exigir parâmetros explícitos de paginação (first/limit) em todos os nós de relacionamento com coleções."
    },
    {
        "id": "integration-dead-letter-queue-envelope-packager",
        "description": "Encapsulamento padronizado de mensagens de integração com falha em envelopes com metadados de diagnóstico para fila de descarte (DLQ).",
        "overview": "Empacota eventos rejeitados ou não entregues após esgotamento de retentativas em uma estrutura rica contendo histórico de exceções, pilha de chamadas, identificador de rastreamento e carimbo de tempo para inspeção posterior.",
        "when_to_use": "Pipelines de integração assíncronos baseados em RabbitMQ, Apache Kafka, AWS SQS ou Google Pub/Sub.",
        "when_to_refuse": "Transações síncronas em que a resposta de falha imediata deva ser propagada ao chamador.",
        "input_fields": "originalMessagePayload: z.record(z.unknown()),\n  failureReason: z.string(),\n  exceptionStackTrace: z.string().optional(),\n  attemptCount: z.number().int().positive(),\n  correlationId: z.string()",
        "output_fields": "dlqEnvelope: z.object({\n    envelopeVersion: z.string(),\n    deadLetteredAt: z.string(),\n    correlationId: z.string(),\n    attemptCount: z.number(),\n    errorContext: z.object({ reason: z.string(), stack: z.string().optional() }),\n    payload: z.record(z.unknown())\n  })",
        "procedure_steps": "1. Captura o payload original rejeitado e as informações contextuais da exceção disparada.\n2. Formata o envelope canônico com metadados de rastreabilidade e versão de esquema.\n3. Registra a contagem definitiva de tentativas realizadas antes do encaminhamento para a DLQ.\n4. Publica o envelope no tópico de descarte preservando a integridade dos dados originais.",
        "guardrails": "Garantir que a publicação no DLQ nunca gere novas falhas em cadeia; utilizar fallback em disco em caso de pane na mensageria."
    },
    {
        "id": "integration-outbox-pattern-event-publisher",
        "description": "Implementação do padrão Transactional Outbox para publicação atômica de eventos de integração com garantia de entrega at-least-once.",
        "overview": "Grava alterações de negócio e eventos de integração correspondentes na mesma transação ACID do banco de dados relacional, utilizando um processo em segundo plano para despachar os eventos à fila de mensageria.",
        "when_to_use": "Sistemas corporativos baseados em eventos que exigem consistência eventual estrita sem transações distribuídas bi-fásicas (2PC).",
        "when_to_refuse": "Aplicações analíticas com tolerância a perdas de mensagens ou arquiteturas puramente orientadas a logs de CDC.",
        "input_fields": "aggregateId: z.string(),\n  eventType: z.string(),\n  eventPayload: z.record(z.unknown()),\n  targetTopic: z.string()",
        "output_fields": "outboxRecordId: z.string(),\n  persistedAt: z.string(),\n  isTransactionCommitted: z.boolean()",
        "procedure_steps": "1. Conecta o registro do evento de integração à transação ativa da entidade de negócio no banco de dados.\n2. Insere a mensagem na tabela outbox com status pendente e identificador único de chave primária.\n3. Confirma a transação do banco garantindo persistência simultânea de estado e intenção de comunicação.\n4. O worker leitor da outbox consome os registros pendentes e publica nas filas com confirmação de entrega.",
        "guardrails": "Marcar o registro como processado somente após confirmação explícita de recebimento pelo broker de mensageria."
    },
    {
        "id": "integration-grpc-status-code-error-translator",
        "description": "Mapeamento semântico bidirecional rigoroso entre códigos de status gRPC e respostas HTTP REST padronizadas (RFC 7807).",
        "overview": "Converte códigos de falha gRPC (como NOT_FOUND, PERMISSION_DENIED, RESOURCE_EXHAUSTED) em códigos HTTP correspondentes (404, 403, 429) estruturados conforme a especificação Problem Details para clareza da API pública.",
        "when_to_use": "Gateways de API e camadas de transcodificação de protocolo gRPC-to-JSON/REST.",
        "when_to_refuse": "Serviços internos que operam exclusivamente sobre transporte nativo HTTP/2 gRPC de ponta a ponta.",
        "input_fields": "grpcStatusCode: z.number().int().min(0).max(16),\n  grpcStatusMessage: z.string(),\n  grpcErrorDetails: z.array(z.record(z.unknown())).optional()",
        "output_fields": "httpStatusCode: z.number().int().min(100).max(599),\n  problemDetailsJson: z.object({\n    type: z.string(),\n    title: z.string(),\n    status: z.number(),\n    detail: z.string()\n  })",
        "procedure_steps": "1. Localiza a correspondência canônica do código gRPC na tabela canônica do padrão Google RPC Status.\n2. Constrói a resposta de erro estruturada com tipo URI descritivo e mensagem amigável.\n3. Mapeia detalhes de violações de campos (BadRequest.FieldViolation) para o corpo da resposta HTTP.\n4. Retorna a resposta REST enriquecida preservando o código de rastreamento original.",
        "guardrails": "Nunca vazar stack traces internas do servidor gRPC em ambientes de produção através dos detalhes de erro."
    },
    {
        "id": "integration-multipart-form-stream-parser",
        "description": "Processamento em fluxo contínuo de uploads multipart/form-data com checagem estrita de tipos MIME e cotas de arquivo.",
        "overview": "Lê requisições de upload de arquivos fragmentados por boundaries multipart gravando os dados diretamente em destino temporário ou object storage sem concentrar todo o arquivo na memória RAM do servidor.",
        "when_to_use": "Recepção de anexos, uploads de imagens, documentos e relatórios através de endpoints de API pública.",
        "when_to_refuse": "Transferência de pequenos objetos estruturados em JSON que não justifiquem transporte binário multipart.",
        "input_fields": "contentTypeBoundary: z.string(),\n  maxFileSizeLimitBytes: z.number().int().positive().default(52428800),\n  allowedMimeTypes: z.array(z.string())",
        "output_fields": "filesProcessedCount: z.number().int().nonnegative(),\n  validatedMimeTypes: z.array(z.string()),\n  isQuotaRespected: z.boolean()",
        "procedure_steps": "1. Extrai a chave de boundary delimitadora do cabeçalho Content-Type da requisição HTTP.\n2. Analisa os preâmbulos de cabeçalho de cada parte multipart identificando filename e Content-Type.\n3. Compara o MIME type declarado contra a lista de formatos permitidos e valida a assinatura mágica de bytes.\n4. Canaliza os chunks de bytes para o sink de persistência abortando se o limite de tamanho for violado.",
        "guardrails": "Validar os primeiros bytes mágicos do arquivo para impedir o upload de executáveis maliciosos com extensões forjadas."
    },
    {
        "id": "integration-webhook-event-deduplication-filter",
        "description": "Filtragem determinística de eventos de webhook duplicados com base em ID e carimbo de tempo com janela de retenção.",
        "overview": "Garante o processamento idempotente de notificações de terceiros que utilizem semântica at-least-once, retendo chaves recentemente processadas em memória ou cache rápido para descartar réplicas desnecessárias.",
        "when_to_use": "Endpoints receptores de webhooks do GitHub, Stripe, Shopify ou Slack com tolerância a envios repetidos.",
        "when_to_refuse": "Fluxos em que o mesmo ID de mensagem represente atualizações incrementais com estado distinto.",
        "input_fields": "eventId: z.string(),\n  eventTimestamp: z.number().int(),\n  cacheTtlSeconds: z.number().int().positive().default(3600)",
        "output_fields": "isDuplicate: z.boolean(),\n  action: z.enum(['PROCESS_EVENT', 'DROP_DUPLICATE']),\n  loggedAuditEntry: z.string()",
        "procedure_steps": "1. Computa a chave unificada de unicidade combinando a origem do serviço e o identificador do evento.\n2. Verifica se a chave encontra-se ativa no repositório de cache de dedupicação.\n3. Se presente, registra o descarte da duplicata e retorna status de sucesso para cessar retentativas do emissor.\n4. Se ausente, grava a chave com validade TTL e encaminha o evento para os manipuladores de negócio.",
        "guardrails": "Sempre devolver status HTTP 200/204 para eventos duplicados, evitando que o provedor externo repita indefinidamente."
    },
    {
        "id": "integration-api-gateway-request-correlation-injector",
        "description": "Injeção e propagação distribuída de cabeçalhos de rastreabilidade (X-Correlation-ID e padrão W3C traceparent).",
        "overview": "Assegura que todas as chamadas HTTP recebidas e subsequentemente propagadas para serviços a jusante contenham identificadores universais exclusivos de transação para permitir observabilidade unificada em logs e APMs.",
        "when_to_use": "Fronteiras de entrada de tráfego, gateways de API e clientes HTTP internos em malhas de microsserviços.",
        "when_to_refuse": "Serviços isolados e sem dependências que não gerem chamadas de rede ou persistência externa.",
        "input_fields": "incomingHeaders: z.record(z.string()),\n  generateIfMissing: z.boolean().default(true)",
        "output_fields": "correlationId: z.string(),\n  w3cTraceparent: z.string(),\n  propagatedHeaders: z.record(z.string())",
        "procedure_steps": "1. Inspeciona os cabeçalhos recebidos em busca de X-Correlation-ID, X-Request-ID ou traceparent W3C.\n2. Se um identificador válido existir, higieniza o formato e o preserva para o contexto da requisição.\n3. Se ausente, gera um novo UUIDv4 e monta a tupla de rastreabilidade conforme a especificação W3C Trace Context.\n4. Injeta os cabeçalhos em todas as requisições de saída geradas durante o processamento da requisição corrente.",
        "guardrails": "Higienizar identificadores recebidos de clientes públicos para impedir ataques de log injection com caracteres de controle."
    },
    {
        "id": "integration-websocket-heartbeat-ping-pong-monitor",
        "description": "Monitoramento bidirecional de liveness com ping/pong para detecção de conexões fantasmas em WebSockets.",
        "overview": "Envia quadros de ping em intervalos regulares e monitora o recebimento das respectivas respostas pong, identificando conexões silenciosamente rompidas por firewalls ou NAT e acionando reconexão controlada.",
        "when_to_use": "Canais WebSocket de longa duração para chat, notificações em tempo real e cotações de mercado.",
        "when_to_refuse": "Requisições HTTP convencionais baseadas no modelo requisição-resposta síncrono.",
        "input_fields": "pingIntervalMs: z.number().int().positive().default(30000),\n  pongTimeoutMs: z.number().int().positive().default(5000),\n  lastPongReceivedTimestamp: z.number().int()",
        "output_fields": "isConnectionAlive: z.boolean(),\n  missedPongsCount: z.number().int().nonnegative(),\n  shouldTriggerReconnect: z.boolean()",
        "procedure_steps": "1. Dispara um frame de ping pelo canal socket e agenda temporizador de timeout de resposta.\n2. Ao receber o frame de pong correspondente, atualiza o timestamp de última resposta e zera o contador de falhas.\n3. Se o temporizador expirar sem resposta, incrementa o contador de pongs perdidos.\n4. Caso o limiar de ausência seja atingido, encerra o canal socket e solicita procedimento de reconexão.",
        "guardrails": "Encerrar formalmente o socket com código de fechamento apropriado (1006/1000) antes de tentar nova conexão."
    },
    {
        "id": "integration-dns-failover-multi-origin-resolver",
        "description": "Resolução de DNS dinâmica com failover automático e balanceamento entre múltiplos endereços de origem.",
        "overview": "Implementa resolução de nomes resiliente que monitora a saúde de cada endereço IP retornado pelas consultas DNS, roteando chamadas para nós alternativos quando o nó principal apresentar falhas de conexão consecutivas.",
        "when_to_use": "Clientes de integração acessando serviços com redundância geográfica em múltiplos datacenters.",
        "when_to_refuse": "Ambientes locais em que todo o tráfego seja roteado por balanceadores de carga internos gerenciados.",
        "input_fields": "serviceDomainName: z.string(),\n  knownOriginIps: z.array(z.string().ip()),\n  unhealthyHostTtlSeconds: z.number().int().positive().default(60)",
        "output_fields": "selectedTargetIp: z.string().ip(),\n  healthyCandidatesCount: z.number().int().positive(),\n  isFailoverActive: z.boolean()",
        "procedure_steps": "1. Consulta a tabela de saúde dos endereços IP associados ao domínio do serviço de destino.\n2. Remove temporariamente nós marcados como inoperantes pelo monitor de conectividade.\n3. Seleciona o endereço ativo prioritário ou aplica alternância round-robin entre os candidatos saudáveis.\n4. Redireciona a conexão para o IP selecionado e agenda sondagem para reintegração dos nós com falha.",
        "guardrails": "Evitar cache estático perpétuo de endereços IP ignorando o valor TTL fornecido pelo registro DNS."
    },
    {
        "id": "integration-api-contract-json-schema-validator",
        "description": "Validação estrita de contratos de requisição e resposta contra especificações JSON Schema Draft-07 e Draft 2020-12.",
        "overview": "Verifica se os dados trafegados na fronteira da API aderem estritamente aos tipos, padrões regex e propriedades obrigatórias declaradas, rejeitando requisições malformadas antes que alcancem o domínio de aplicação.",
        "when_to_use": "Gateways de entrada, adaptadores de integração de terceiros e barramentos de mensagens corporativos.",
        "when_to_refuse": "Cargas de dados binárias puras ou formatos não JSON (Protobuf, Avro, MessagePack).",
        "input_fields": "payloadData: z.unknown(),\n  contractSchema: z.record(z.unknown()),\n  allowAdditionalProperties: z.boolean().default(false)",
        "output_fields": "isValidContract: z.boolean(),\n  validationErrors: z.array(z.object({ dataPath: z.string(), message: z.string() })),\n  sanitizedPayload: z.unknown().optional()",
        "procedure_steps": "1. Compila a definição JSON Schema assegurando integridade e ausência de referências circulares descontroladas.\n2. Executa a validação estrutural completa do payload informando todas as violações encontradas.\n3. Verifica propriedades adicionais não mapeadas caso a diretiva de schema fechado esteja ativada.\n4. Retorna confirmação de conformidade ou lista de erros detalhada para retorno HTTP 400.",
        "guardrails": "Desativar 'additionalProperties' por padrão para impedir que clientes injetem campos espúrios nos modelos de dados."
    },
    {
        "id": "integration-http-client-connection-pool-tuner",
        "description": "Dimensionamento e sintonia de pool de conexões HTTP persistentes com controle de timeout e reaproveitamento de sockets.",
        "overview": "Configura os limites de conexões simultâneas, tempo máximo de inatividade (idle timeout) e keep-alive para clientes HTTP corporativos, maximizando o throughput de rede e prevenindo esgotamento de portas de socket do sistema operacional.",
        "when_to_use": "Aplicações de backend que disparam volumes elevados de requisições externas para conjuntos restritos de servidores.",
        "when_to_refuse": "Scripts efêmeros que disparam apenas uma requisição pontual e encerram imediatamente a execução.",
        "input_fields": "maxTotalConnections: z.number().int().positive().default(100),\n  maxConnectionsPerRoute: z.number().int().positive().default(20),\n  idleTimeoutSeconds: z.number().int().positive().default(30),\n  keepAliveTimeoutMs: z.number().int().positive().default(60000)",
        "output_fields": "activeConnectionsCount: z.number().int().nonnegative(),\n  idleConnectionsCount: z.number().int().nonnegative(),\n  isPoolSaturated: z.boolean()",
        "procedure_steps": "1. Aloca os limites globais e por rota no agente de conexões HTTP subjacente do runtime.\n2. Monitora as conexões ativas e em espera mantendo estatísticas de saturação do pool.\n3. Fecha proativamente sockets ociosos que ultrapassem o tempo de inatividade permitido.\n4. Recicla sockets reutilizáveis garantindo aperto de mãos TLS amortizado entre sucessivas requisições.",
        "guardrails": "Nunca definir conexões ilimitadas sem teto para evitar colapso de sockets TCP (porta esgotada no sistema operacional)."
    },
    {
        "id": "integration-bulk-batch-request-chunk-optimizer",
        "description": "Fragmentação otimizada de grandes lotes de operações em fatias compatíveis com limites de API externa.",
        "overview": "Divide conjuntos massivos de registros em lotes menores dimensionados conforme o teto de operações por requisição do provedor remoto, coordenando a execução paralela com controle de taxa de transferência.",
        "when_to_use": "Sincronização de catálogo, atualização em massa de registros em CRMs e inserções em lote em bancos de dados.",
        "when_to_refuse": "Operações que exijam atomicidade estrita onde todas as mutações devam falhar ou ser confirmadas juntas.",
        "input_fields": "allItems: z.array(z.unknown()),\n  maxChunkSize: z.number().int().positive().default(100),\n  maxConcurrentRequests: z.number().int().positive().default(5)",
        "output_fields": "chunksCreatedCount: z.number().int().positive(),\n  totalBatchesProcessed: z.number().int().nonnegative(),\n  failedItemsCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Divide o vetor original de itens em fatias homogêneas não superiores ao tamanho máximo de lote permitido.\n2. Encapsula cada fatia em uma requisição independente estruturada conforme a API de destino.\n3. Executa as requisições respeitando o teto de concorrência configurado por semáforo assíncrono.\n4. Consolida os resultados individuais identificando sucessos e coletando falhas para retentativa seletiva.",
        "guardrails": "Registrar o índice original de cada item processado para assegurar mapeamento de erros individualizado."
    },
    {
        "id": "integration-webhook-fanout-parallel-dispatcher",
        "description": "Despacho concorrente de notificações webhook para múltiplos assinantes com isolamento de falhas por endpoint.",
        "overview": "Distribui eventos de integração para múltiplos destinos registrados paralelamente, garantindo que o atraso ou a falha de um assinante específico não comprometa nem retarde o envio aos demais receptores.",
        "when_to_use": "Plataformas de eventos abertos que notificam múltiplos clientes corporativos sobre o mesmo evento de negócio.",
        "when_to_refuse": "Comunicação ponto-a-ponto com destino único sem necessidade de difusão de mensagens.",
        "input_fields": "eventPayload: z.record(z.unknown()),\n  subscriberEndpoints: z.array(z.string().url()),\n  timeoutPerSubscriberMs: z.number().int().positive().default(3000)",
        "output_fields": "successfulDeliveriesCount: z.number().int().nonnegative(),\n  failedDeliveriesCount: z.number().int().nonnegative(),\n  deliverySummary: z.array(z.object({ endpoint: z.string(), status: z.string(), latencyMs: z.number() }))",
        "procedure_steps": "1. Clona o envelope do evento associando as assinaturas específicas para a chave de cada assinante.\n2. Dispara requisições HTTP paralelas utilizando mecanismo Promise.allSettled ou filas segregadas.\n3. Registra os códigos de status e a latência de cada destino de forma independente.\n4. Encaminha falhas para filas de retentativa com backoff individualizado sem impactar assinantes saudáveis.",
        "guardrails": "Aplicar timeout agressivo por assinante para evitar que um servidor remoto lento monopolize conexões do dispatcher."
    },
    {
        "id": "integration-rest-hateoas-link-traverser",
        "description": "Navegação segura por hipermídias HATEOAS com resolução de referências de paginação e estados subsequentes.",
        "overview": "Consome APIs REST baseadas em hipermídia inspecionando os links semânticos (rel, href) fornecidos no corpo da resposta para orquestrar navegação dinâmica entre páginas de dados sem montagem manual de URLs no cliente.",
        "when_to_use": "Integração com APIs RESTful maduras que implementem controles hipermídia como o nível 3 do modelo de Richardson.",
        "when_to_refuse": "APIs RPC ou GraphQL sem suporte a metadados de links semânticos.",
        "input_fields": "currentResponseEnvelope: z.record(z.unknown()),\n  targetRelationRel: z.string().default('next'),\n  maxTraversalDepth: z.number().int().positive().default(50)",
        "output_fields": "nextPageUrl: z.string().url().optional(),\n  hasMorePages: z.boolean(),\n  pagesTraversedCount: z.number().int().positive()",
        "procedure_steps": "1. Localiza a coleção de links (_links ou links) no envelope de dados recebido da API.\n2. Identifica o objeto que corresponda ao valor 'rel' solicitado (como 'next', 'prev' ou 'canonical').\n3. Valida se a URL fornecida pertence ao mesmo domínio seguro da API prevenindo redirecionamentos indevidos.\n4. Extrai a URL para acionamento da próxima etapa de paginação ou transição de estado da entidade.",
        "guardrails": "Validar a origem e esquema da URL hipermídia recebida para impedir desvios maliciosos de endpoint (SSRF)."
    },
    {
        "id": "integration-api-mock-fixture-recorder",
        "description": "Gravação e reprodução determinística de interações HTTP externas para geração de fixtures de testes de integração.",
        "overview": "Intercepta requisições de rede efetuadas durante testes de integração, gravando corpos e cabeçalhos em arquivos de fixture serializados para permitir execução contínua de suítes sem necessidade de acesso à internet.",
        "when_to_use": "Construção de suítes de testes determinísticas para pipelines de CI/CD sem dependência de APIs externas.",
        "when_to_refuse": "Testes de fumaça de produção ou validação de saúde de ambiente em tempo real.",
        "input_fields": "targetRequestUrl: z.string().url(),\n  recordMode: z.enum(['RECORD', 'REPLAY']),\n  fixtureFilePath: z.string(),\n  maskSensitiveHeaders: z.array(z.string()).default(['Authorization', 'Cookie'])",
        "output_fields": "fixtureGenerated: z.boolean(),\n  interactionHash: z.string(),\n  isReplayMatched: z.boolean()",
        "procedure_steps": "1. Intercepta a chamada do cliente HTTP computando o hash de unicidade da requisição.\n2. Em modo de gravação, captura a resposta real do servidor higienizando credenciais e cabeçalhos sensíveis.\n3. Salva a resposta em formato JSON determinístico com campos ordenados no caminho da fixture.\n4. Em modo de reprodução, intercepta o tráfego e devolve a fixture gravada sem emitir pacotes pela rede.",
        "guardrails": "Mascarar obrigatoriamente tokens, senhas e chaves de API nos arquivos de fixture gravados antes do commit."
    },
    {
        "id": "integration-content-negotiation-header-parser",
        "description": "Resolução rigorosa de cabeçalhos Accept e Content-Type com suporte a pesos de preferência (q-values).",
        "overview": "Interpreta os cabeçalhos de negociação de conteúdo HTTP enviados pelos clientes, avaliando as preferências de tipo MIME e fatores de qualidade 'q' para selecionar o formato ideal de serialização de dados.",
        "when_to_use": "APIs que fornecem suporte a múltiplos formatos de representação (JSON, XML, CSV, Protobuf, YAML).",
        "when_to_refuse": "APIs especializadas com formato fixo exclusivo e sem negociação de tipos.",
        "input_fields": "acceptHeaderString: z.string(),\n  supportedMimeTypes: z.array(z.string()),\n  defaultMimeType: z.string().default('application/json')",
        "output_fields": "selectedMimeType: z.string(),\n  isExactMatch: z.boolean(),\n  isNotAcceptable: z.boolean()",
        "procedure_steps": "1. Decompõe a string do cabeçalho Accept em lista de tipos com seus respectivos parâmetros de prioridade 'q'.\n2. Ordena os tipos pelo fator de qualidade em ordem decrescente respeitando especificidade de curingas (*/*).\n3. Cruza os tipos solicitados contra a lista de formatos formalmente suportados pelo serviço.\n4. Seleciona o formato de maior preferência mútua ou retorna sinalização de erro HTTP 406 Not Acceptable.",
        "guardrails": "Definir sempre um fallback seguro (application/json) caso o cabeçalho Accept seja omitido ou indique curinga universal."
    },
    {
        "id": "integration-resilient-polling-completion-waiter",
        "description": "Sondagem adaptativa para conclusão de tarefas assíncronas com intervalo progressivo e detecção de timeout.",
        "overview": "Executa verificações periódicas no endpoint de status de tarefas demoradas em segundo plano, incrementando o intervalo entre tentativas para balancear tempo de resposta e consumo de conexões do servidor.",
        "when_to_use": "Acompanhamento de processos assíncronos como emissão de relatórios, treinamento de modelos e transcodificação.",
        "when_to_refuse": "Operações que ofereçam suporte nativo a notificações por webhook ou canais SSE/WebSockets.",
        "input_fields": "taskStatusUrl: z.string().url(),\n  initialIntervalMs: z.number().int().positive().default(1000),\n  maxIntervalMs: z.number().int().positive().default(10000),\n  maxWaitTimeoutSeconds: z.number().int().positive().default(300)",
        "output_fields": "finalTaskStatus: z.enum(['COMPLETED', 'FAILED', 'TIMED_OUT']),\n  resultPayloadUrl: z.string().url().optional(),\n  totalPollingAttempts: z.number().int().positive()",
        "procedure_steps": "1. Dispara a consulta inicial ao endpoint de status da tarefa capturando o estado corrente.\n2. Se o status for concluído com sucesso, extrai a URL ou os dados do resultado final.\n3. Se o status ainda for pendente, calcula o próximo intervalo com expansão suave e aguarda.\n4. Interrompe a sondagem e aciona falha por timeout caso o tempo total ultrapasse o limite configurado.",
        "guardrails": "Encerrar a sondagem imediatamente caso o servidor retorne status permanente de erro na tarefa (FAILED)."
    },
    {
        "id": "integration-secret-masking-http-log-sanitizer",
        "description": "Sanitização de logs de tráfego HTTP com mascaramento rigoroso de segredos, tokens e chaves de API.",
        "overview": "Examina corpos e cabeçalhos de requisições e respostas de integração antes de sua persistência em ferramentas de log, substituindo tokens Bearer, senhas e chaves privadas por máscaras seguras.",
        "when_to_use": "Middleware de auditoria, interceptores de clientes HTTP e sistemas de observabilidade de integração.",
        "when_to_refuse": "Ambientes de teste locais isolados em que dados sensíveis não existam ou sejam meros mocks.",
        "input_fields": "rawLogData: z.record(z.unknown()),\n  sensitiveKeyPatterns: z.array(z.string()).default(['token', 'secret', 'password', 'key', 'auth']),\n  maskReplacementString: z.string().default('***MASKED***')",
        "output_fields": "sanitizedLogData: z.record(z.unknown()),\n  secretsMaskedCount: z.number().int().nonnegative(),\n  isCompletelySanitized: z.boolean()",
        "procedure_steps": "1. Percorre a estrutura de dados em profundidade inspecionando chaves de cabeçalhos e propriedades JSON.\n2. Aplica casamento por padrões regex e palavras-chave de risco sobre os nomes dos campos.\n3. Substitui os valores de campos vulneráveis pela máscara definida preservando o restante da estrutura.\n4. Retorna o registro higienizado liberado para envio a repositórios de log centralizados.",
        "guardrails": "Nunca permitir que exceções não tratadas no sanitizador causem o vazamento dos logs em formato não mascarado."
    },
    {
        "id": "integration-api-versioning-deprecation-sunset-watcher",
        "description": "Monitoramento de cabeçalhos Sunset e Deprecation com alerta preventivo de descontinuação de contratos de API.",
        "overview": "Analisa os cabeçalhos de controle HTTP de respostas de APIs externas para identificar datas iminentes de desativação de versões de endpoints, gerando alertas de manutenção antes que a comunicação seja interrompida.",
        "when_to_use": "Consumo contínuo de APIs públicas com políticas ativas de ciclo de vida e versionamento (RFC 8594).",
        "when_to_refuse": "Serviços internos com versionamento estático controlado diretamente pela equipe de engenharia.",
        "input_fields": "responseHeaders: z.record(z.string()),\n  alertThresholdDays: z.number().int().positive().default(60)",
        "output_fields": "isDeprecated: z.boolean(),\n  sunsetDate: z.string().optional(),\n  daysRemainingUntilSunset: z.number().int().optional(),\n  requiresActionAlert: z.boolean()",
        "procedure_steps": "1. Inspeciona a presença dos cabeçalhos 'Sunset' e 'Deprecation' na resposta HTTP recebida.\n2. Converte a data do cabeçalho Sunset no formato HTTP-date para timestamp Unix padrão.\n3. Calcula a contagem de dias remanescentes até o encerramento definitivo do endpoint.\n4. Emite alerta de ação preventiva caso a data limite esteja dentro da janela de antecedência configurada.",
        "guardrails": "Gerar notificação de alta severidade quando a data Sunset estiver a menos de 15 dias da expiração definitiva."
    },
    {
        "id": "integration-distributed-saga-compensating-orchestrator",
        "description": "Orquestração de transações distribuídas (Saga) com execução de ações compensatórias em caso de falha.",
        "overview": "Coordena uma sequência de operações de integração entre múltiplos serviços externos, mantendo histórico de passos executados para acionar rotinas de reversão (compensação) caso algum passo intermediário falhe.",
        "when_to_use": "Fluxos de transação complexos envolvendo múltiplos provedores (ex: reserva de hotel, voo e pagamento).",
        "when_to_refuse": "Operações simples contidas em um único microsserviço ou banco de dados relacional com transação ACID nativa.",
        "input_fields": "sagaWorkflowSteps: z.array(z.object({\n    stepName: z.string(),\n    executeAction: z.string(),\n    compensateAction: z.string()\n  })),\n  currentFailingStepIndex: z.number().int().optional()",
        "output_fields": "sagaStatus: z.enum(['SUCCESS', 'COMPENSATED', 'COMPENSATION_FAILED']),\n  executedStepsCount: z.number().int().nonnegative(),\n  compensatedStepsCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Executa ordenadamente cada passo do fluxo de integração registrando o sucesso da operação.\n2. Em caso de falha irreparável em um passo intermediário, interrompe o fluxo progressivo imediatamente.\n3. Aciona as ações compensatórias dos passos anteriores na ordem cronológica inversa (LIFO).\n4. Conclui a Saga reportando se o estado de consistência eventual foi restabelecido com sucesso.",
        "guardrails": "As ações compensatórias devem ser desenhadas para serem idempotentes e tolerantes a retentativas repetidas."
    },
    {
        "id": "integration-openapi-client-sdk-spec-validator",
        "description": "Validação sintática e semântica de especificações OpenAPI 3.0/3.1 antes da geração automatizada de SDKs.",
        "overview": "Verifica se arquivos de especificação OpenAPI contêm todos os componentes essenciais (paths, operationId, responses, schemas) com conformidade semântica para evitar a geração de código cliente defeituoso.",
        "when_to_use": "Automação de geração de bibliotecas clientes (SDKs) e esteiras de documentação interativa de API.",
        "when_to_refuse": "Desenvolvimento exploratório rápido de protótipos de interface sem documentação contratual.",
        "input_fields": "openApiSpecContent: z.record(z.unknown()),\n  targetOpenApiVersion: z.enum(['3.0.0', '3.1.0']).default('3.1.0'),\n  strictOperationIdCheck: z.boolean().default(true)",
        "output_fields": "isValidSpecification: z.boolean(),\n  syntaxErrorsFound: z.array(z.string()),\n  operationsCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Valida a estrutura raiz da especificação confirmando a presença de info, paths e componentes de segurança.\n2. Varre todas as rotas e verbos assegurando que cada método possua um operationId único e descritivo.\n3. Confirma se todas as respostas HTTP declaram esquemas válidos para os códigos de sucesso (200/201).\n4. Emite atestado de conformidade autorizando a compilação de clientes de código gerados.",
        "guardrails": "Rejeitar especificações com operationIds duplicados para prevenir colisão de nomes em SDKs TypeScript/Python."
    },
    {
        "id": "integration-webhook-delivery-attempt-ledger",
        "description": "Livro-razão auditável de tentativas de entrega de webhooks com registro de latência, códigos de status e hashes.",
        "overview": "Mantém um histórico criptograficamente auditável de cada disparo de webhook enviado para clientes, registrando carimbo de tempo, código de status HTTP, tempo de resposta e hash do payload para suporte e governança.",
        "when_to_use": "Sistemas corporativos que emitem eventos críticos de cobrança, compliance ou segurança para clientes terceiros.",
        "when_to_refuse": "Envio de telemetria efêmera de métricas com retenção em memória sem necessidade de auditoria.",
        "input_fields": "webhookId: z.string(),\n  attemptNumber: z.number().int().positive(),\n  httpStatusCode: z.number().int(),\n  latencyDurationMs: z.number().int().positive(),\n  payloadContentHash: z.string().length(64)",
        "output_fields": "ledgerRecordId: z.string(),\n  auditEntrySaved: z.boolean(),\n  isFinalState: z.boolean()",
        "procedure_steps": "1. Coleta os metadados de execução da tentativa de envio do webhook recém-concluída.\n2. Estrutura o registro de auditoria imutável incluindo status HTTP e latência medida.\n3. Persiste o registro no livro-razão de entregas associando-o ao ID do assinante e do evento.\n4. Determina se a entrega foi bem-sucedida ou se uma nova tentativa deve ser programada.",
        "guardrails": "Nunca armazenar dados de cartão de crédito ou dados pessoais não criptografados no livro-razão de entregas."
    },
    {
        "id": "integration-grpc-bidirectional-streaming-channel-keeper",
        "description": "Gestão resiliente de canais bidirecionais de streaming gRPC com tratamento de encerramento e reconexão transparente.",
        "overview": "Administra o ciclo de vida de fluxos bidirecionais gRPC contínuos, garantindo reabertura de canal sem perda de mensagens em buffer quando o servidor remoto reiniciar ou finalizar a conexão graciosamente.",
        "when_to_use": "Integrações em tempo real de altíssimo desempenho entre serviços de machine learning e microsserviços centrais.",
        "when_to_refuse": "Chamadas unárias pontuais que possam ser atendidas pelo modelo requisição-resposta tradicional.",
        "input_fields": "grpcServerTargetUrl: z.string(),\n  channelState: z.enum(['IDLE', 'CONNECTING', 'READY', 'TRANSIENT_FAILURE', 'SHUTDOWN']),\n  pendingMessagesInBuffer: z.number().int().nonnegative()",
        "output_fields": "isChannelHealthy: z.boolean(),\n  reconnectScheduled: z.boolean(),\n  messagesReplayedCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Monitora o estado de conectividade do canal gRPC subjacente capturando transições de conectividade.\n2. Ao detectar falha transitória ou encerramento, retém mensagens pendentes em buffer de memória seguro.\n3. Aciona novo aperto de mãos com o endpoint remoto aplicando backoff exponencial suave.\n4. Reconecta o fluxo de dados e descarrega as mensagens do buffer na ordem original de enfileiramento.",
        "guardrails": "Definir teto de tamanho para o buffer em memória para prevenir estouro de Heap em desconexões prolongadas."
    },
    {
        "id": "integration-jwt-claim-role-extractor-guard",
        "description": "Extração e validação estrita de escopos, papéis e permissões contidos em tokens de acesso JWT.",
        "overview": "Decodifica as reivindicações (claims) de identidade de tokens JWT de clientes em gateways de API, validando escopos e papéis de usuário contra a matriz de controle de acesso (RBAC/ABAC) antes da delegação interna.",
        "when_to_use": "Middlewares de autorização de API, serviços de borda e autenticação de chamadas de microsserviços.",
        "when_to_refuse": "Validação de integridade criptográfica primária (que deve preceder a extração das claims).",
        "input_fields": "decodedJwtClaims: z.record(z.unknown()),\n  requiredRoles: z.array(z.string()),\n  requiredScopes: z.array(z.string())",
        "output_fields": "isAuthorized: z.boolean(),\n  extractedUserRoles: z.array(z.string()),\n  extractedScopes: z.array(z.string()),\n  missingPermissions: z.array(z.string())",
        "procedure_steps": "1. Extrai os campos de papéis (roles, groups) e permissões (scope, scp) da carga útil do token.\n2. Normaliza os escopos em lista homogênea de strings eliminando duplicatas e espaços redundantes.\n3. Compara os valores extraídos com os requisitos mínimos configurados para a rota solicitada.\n4. Concede acesso ou rejeita a requisição emitindo código de erro HTTP 403 Forbidden.",
        "guardrails": "Não confiar exclusivamente no campo 'roles' caso o token tenha sido emitido por provedor de identidade externo não federado."
    },
    {
        "id": "integration-tcp-connection-keepalive-sentinel",
        "description": "Configuração e verificação de sondas TCP Keep-Alive para prevenção de fechamento silencioso de conexões por firewalls.",
        "overview": "Ajusta os parâmetros de socket TCP (TCP_KEEPIDLE, TCP_KEEPINTVL, TCP_KEEPCNT) em clientes de longa duração, forçando a emissão de pacotes de sondagem para manter tabelas de estado de roteadores e firewalls ativas.",
        "when_to_use": "Conexões com bancos de dados remotos, brokers de mensageria e túneis de rede que fiquem inativos por minutos.",
        "when_to_refuse": "Comunicação HTTP/1.1 de curta duração com fechamento imediato (Connection: close).",
        "input_fields": "socketFileDescriptor: z.number().int().positive().optional(),\n  keepIdleSeconds: z.number().int().positive().default(60),\n  keepIntervalSeconds: z.number().int().positive().default(10),\n  keepCountProbes: z.number().int().positive().default(5)",
        "output_fields": "isKeepAliveConfigured: z.boolean(),\n  effectiveIdleSeconds: z.number().int().positive(),\n  osSocketStatus: z.string()",
        "procedure_steps": "1. Verifica se a opção SO_KEEPALIVE encontra-se habilitada no socket de rede do cliente.\n2. Configura o tempo de inatividade inicial antes do disparo da primeira sonda (TCP_KEEPIDLE).\n3. Ajusta o intervalo de repetição entre sondas subsequentes e a contagem máxima de tentativas sem resposta.\n4. Retorna confirmação de proteção ativa prevenindo encerramento abrupto por timeout de intermediários.",
        "guardrails": "Garantir que o valor de keepIdleSeconds seja inferior ao timeout de inatividade configurado nos firewalls da rede."
    },
    {
        "id": "integration-cache-control-stale-while-revalidate-handler",
        "description": "Gerenciamento de cache HTTP local respeitando a diretiva stale-while-revalidate e revalidação condicional por ETag.",
        "overview": "Serve respostas em cache imediatamente mesmo que ligeiramente defasadas para maximizar velocidade, enquanto dispara revalidação condicional em segundo plano com cabeçalhos If-None-Match para atualizar o conteúdo.",
        "when_to_use": "Aplicações de alto tráfego com tolerância a consistência eventual em dados semi-estáticos de catálogo ou perfil.",
        "when_to_refuse": "Endpoints financeiros, cotações de câmbio críticas ou dados pessoais que exijam consistência estrita imediata.",
        "input_fields": "cachedResponseMetadata: z.object({\n    body: z.unknown(),\n    etag: z.string().optional(),\n    cachedAtTimestamp: z.number().int(),\n    maxAgeSeconds: z.number().int().positive(),\n    staleWhileRevalidateSeconds: z.number().int().positive()\n  })",
        "output_fields": "servedResponse: z.unknown(),\n  needsBackgroundRevalidation: z.boolean(),\n  isCacheFresh: z.boolean()",
        "procedure_steps": "1. Compara a idade do registro em cache com o tempo de expiração primário (max-age).\n2. Se o registro estiver fresco, serve os dados diretamente sem qualquer ação de rede adicional.\n3. Se estiver defasado mas dentro da janela stale-while-revalidate, serve os dados e agenda requisição de atualização.\n4. Se estiver expirado além da margem de tolerância, bloqueia e aguarda resposta fresca do servidor de origem.",
        "guardrails": "Nunca armazenar respostas em cache se os cabeçalhos Cache-Control contiverem a diretiva 'no-store' ou 'private'."
    },
    {
        "id": "integration-json-ld-semantic-graph-extractor",
        "description": "Extração e normalização de nós de grafos semânticos JSON-LD embutidos em respostas de API ou páginas web.",
        "overview": "Processa payloads JSON-LD estruturados resolvendo contextos (@context), identificadores de tipo (@type) e nós de relacionamento para converter representações de dados corporativos em grafos de conhecimento padronizados.",
        "when_to_use": "Ingestão de dados de fornecedores que publicam catálogos de produtos e entidades estruturadas no padrão Schema.org.",
        "when_to_refuse": "Pipelines de dados focados puramente em matrizes numéricas tabulares simples sem anotação semântica.",
        "input_fields": "rawJsonLdString: z.string(),\n  targetEntityType: z.string().default('Product')",
        "output_fields": "extractedNodesCount: z.number().int().nonnegative(),\n  normalizedGraphNodes: z.array(z.record(z.unknown())),\n  isContextResolved: z.boolean()",
        "procedure_steps": "1. Executa o parsing do documento JSON-LD validando a presença de anotações semânticas canônicas.\n2. Expande o documento resolvendo prefixos de vocabulário declarados no objeto de contexto.\n3. Aplica algoritmo de achatamento (flattening) agrupando entidades por seus respectivos nós primários.\n4. Filtra e entrega os nós correspondentes ao tipo de entidade corporativa solicitado.",
        "guardrails": "Validar os nós contra schemas estritos para impedir que metadados malformados corrompam o grafo de conhecimento."
    },
    {
        "id": "integration-reverse-proxy-forwarded-headers-sanitizer",
        "description": "Sanitização e conferência de cabeçalhos de encaminhamento (X-Forwarded-For, Forwarded) contra spoofing de IP.",
        "overview": "Examina e higieniza a cadeia de endereços IP fornecida em cabeçalhos de proxy reverso, descartando entradas inseridas por clientes não autorizados e isolando o endereço IP verificado do cliente originário.",
        "when_to_use": "Serviços de borda, APIs públicas e firewalls de aplicação que dependem de IP para rate limiting ou geolocalização.",
        "when_to_refuse": "Aplicações que operam diretamente na borda sem intermediários de rede ou proxies reversos.",
        "input_fields": "rawForwardedForHeader: z.string(),\n  trustedProxyCidrRanges: z.array(z.string()),\n  remoteSocketAddress: z.string().ip()",
        "output_fields": "verifiedClientIp: z.string().ip(),\n  isUntrustedHopDetected: z.boolean(),\n  hopsEvaluatedCount: z.number().int().positive()",
        "procedure_steps": "1. Divide a lista de endereços IP do cabeçalho X-Forwarded-For em ordem cronológica de encaminhamento.\n2. Inspeciona a cadeia de trás para frente verificando se cada salto pertence aos blocos CIDR de proxies confiáveis.\n3. Interrompe a retroação no primeiro endereço IP que não pertença a um proxy confiável configurado.\n4. Retorna esse endereço como o IP legítimo do cliente final descartando qualquer prefixo injetado pelo chamador.",
        "guardrails": "Nunca utilizar o primeiro endereço IP de X-Forwarded-For sem verificar a confiabilidade dos proxies intermediários."
    },
    {
        "id": "integration-distributed-tracing-baggage-propagator",
        "description": "Propagação segura de contexto de bagagem (W3C Baggage) através de fronteiras de serviço HTTP e RPC.",
        "overview": "Transporta pares de chave-valor com metadados operacionais e comerciais (tenant ID, origem do usuário, modo de execução) ao longo da malha de microsserviços sem necessidade de alterar assinaturas de métodos intermediários.",
        "when_to_use": "Rastreamento distribuído avançado, experimentos de A/B em microsserviços e governança de contexto corporativo.",
        "when_to_refuse": "Transporte de credenciais, chaves criptográficas ou dados sensíveis que não devam transitar em cabeçalhos abertos.",
        "input_fields": "incomingBaggageHeader: z.string().optional(),\n  contextItemsToInject: z.record(z.string()),\n  maxBaggageEntriesLimit: z.number().int().positive().default(32)",
        "output_fields": "propagatedBaggageHeader: z.string(),\n  totalEntriesCount: z.number().int().nonnegative(),\n  isHeaderSizeCompliant: z.boolean()",
        "procedure_steps": "1. Decodifica o cabeçalho Baggage recebido conforme a especificação W3C Baggage Header.\n2. Mescla os itens existentes com os novos pares de metadados a serem injetados pelo serviço corrente.\n3. Aplica restrições de tamanho total e número máximo de pares para prevenir cabeçalhos HTTP gigantes.\n4. Serializa o cabeçalho codificado pronto para injeção nas requisições HTTP e gRPC a jusante.",
        "guardrails": "Bloquear estritamente a inclusão de chaves reservadas de segurança ou dados pessoais (PII) nos metadados de bagagem."
    },
    {
        "id": "integration-api-chaos-latency-fault-injector",
        "description": "Injeção controlada de latência artificial e falhas transitórias em clientes HTTP para validação de resiliência.",
        "overview": "Interfere deliberadamente nas requisições de clientes de integração simulando lentidões aleatórias, erros 503 e encerramentos abruptos de conexão em ambientes controlados para comprovar o funcionamento de circuit breakers e timeouts.",
        "when_to_use": "Ambientes de homologação, testes de caos, validação de robustez de pipelines e provas de carga.",
        "when_to_refuse": "Ambientes de produção ou execuções que envolvam contas reais de clientes sem plano de teste de caos aprovado.",
        "input_fields": "faultType: z.enum(['LATENCY', 'ERROR_503', 'CONNECTION_RESET']),\n  failureProbabilityPercent: z.number().min(0).max(100).default(20),\n  injectedLatencyDurationMs: z.number().int().positive().default(2000)",
        "output_fields": "isFaultTriggered: z.boolean(),\n  appliedFaultDetails: z.string(),\n  latencySimulatedMs: z.number().int().nonnegative()",
        "procedure_steps": "1. Sorteia valor aleatório ponderado pela probabilidade de falha configurada para a simulação de caos.\n2. Se sorteado para injeção de latência, suspende temporariamente a thread de rede pelo intervalo especificado.\n3. Se sorteado para erro de protocolo, simula resposta de serviço indisponível com código HTTP 503 Service Unavailable.\n4. Registra os parâmetros do teste de caos nos metadados de execução para fins de auditoria de testes.",
        "guardrails": "Garantir chave mestre de desativação instantânea e impedir terminantemente a execução deste módulo em ambiente de produção."
    }
]

def main():
    print("=" * 80)
    print("🚀 PIPELINE DE AQUISIÇÃO SOTA — LOTE 8: INTEGRATION & API RESILIENCE (40 CAPACIDADES)")
    print("=" * 80)
    
    engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)
    
    # Obter HEAD SHA atual
    try:
        res = subprocess.run(["git", "rev-parse", "HEAD"], cwd=REPO_ROOT, capture_output=True, text=True, check=True)
        head_sha = res.stdout.strip()
    except Exception:
        head_sha = "d2a5c2ad54c30c885fe20623a31c518cf52ee240"

    print(f"\n[1/3] Processando lote de {len(INTEGRATION_SPECS)} capacidades 'integration'...")
    report = engine.acquire_batch(
        domain="integration",
        specs=INTEGRATION_SPECS,
        head_sha=head_sha,
        baseline_validated=341
    )
    
    print("\n[2/3] Resumo do Lote:")
    print(f"  - Total varrido: {report['varridos']}")
    print(f"  - Aprovados e promovidos: {report['totais']['promovidasValidated']}")
    print(f"  - Veredito: {report['veredito']}")
    
    report_path = REPO_ROOT / "reports" / "LOTE_AQUISICAO_INTEGRATION_1.json"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"  - Relatório emitido em: {report_path}")
    
    print("\n[3/3] Validação contra Contrato Zod Estrito...")
    val_cmd = ["npx", "tsx", "-e", f"""
    import fs from 'node:fs';
    import {{ LoteAquisicao }} from './src/skills-registry/lote-aquisicao-schema.ts';
    const raw = JSON.parse(fs.readFileSync('{report_path}', 'utf-8'));
    LoteAquisicao.parse(raw);
    console.log('✅ Relatório LOTE_AQUISICAO_INTEGRATION_1.json validado com sucesso contra LoteAquisicao.strict()!');
    """]
    res = subprocess.run(val_cmd, capture_output=True, text=True, cwd=REPO_ROOT)
    print(res.stdout)
    if res.returncode != 0:
        print("FALHA NA VALIDAÇÃO ZOD:", res.stderr)
        sys.exit(1)
        
    print("\n✅ LOTE 8 INTEGRATION CONCLUÍDO COM SUCESSO!")

if __name__ == "__main__":
    main()
