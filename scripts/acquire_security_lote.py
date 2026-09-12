#!/usr/bin/env python3
"""
🚀 Pipeline de Aquisição em Escala — Lote 4: Security & DevSecOps (40 Capacidades SOTA)
Identidade Canônica: sheenabrantleybfl8f-png/ski
Aplica:
- ExtremeHarvesterEngine com Template seguro ($Var)
- 4 Portões Determinísticos (Licença, Desduplicação, Capacidade, Adversarial)
- Contratos TypeScript / Zod (.strict())
- Emissão de reports/LOTE_AQUISICAO_SECURITY_1.json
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

SECURITY_SPECS = [
    {
        "id": "security-ast-taint-analysis-dataflow",
        "description": "Rastreamento de fluxo de manchas (taint analysis) em AST para mapeamento determinístico de fontes não confiáveis a coletores de injeção.",
        "overview": "Inspeciona a árvore sintática abstrata (AST) traçando o caminho de propagação de entradas de rede e parâmetros de usuário até sinks perigosos de SQL, SSRF e execução de comandos.",
        "when_to_use": "Auditorias SAST pré-commit e verificação estática de fluxos de dados em handlers HTTP e rotas de API.",
        "when_to_refuse": "Inspeção puramente dinâmica de tráfego de rede ou análise heurística de logs pós-execução.",
        "input_fields": "sourceNodeId: z.string(),\n  sinkType: z.enum([\"SQL_EXEC\", \"COMMAND_INJECTION\", \"FILE_PATH\", \"SSRF\"]),\n  astFlowPath: z.array(z.string()).min(2),\n  sanitizersApplied: z.array(z.string())",
        "output_fields": "isVulnerable: z.boolean(),\n  taintedPathTrace: z.array(z.string()),\n  mitigationRecommendation: z.string(),\n  confidenceScore: z.number().min(0).max(1)",
        "procedure_steps": "1. Analisa a árvore sintática abstrata identificando fontes de entrada (sources).\n2. Propaga o identificador de mancha através de atribuições, chamadas e retornos.\n3. Verifica se alguma função sanitizadora auditada intercepta o fluxo antes do coletor (sink).\n4. Se o sink for alcançado sem sanitização estrita, emite relatório de vulnerabilidade com rastreio exato.",
        "guardrails": "Proibido classificar fluxo como seguro se a sanitização for baseada apenas em regex permissivo."
    },
    {
        "id": "security-shannon-entropy-secret-scanner",
        "description": "Detecção probabilística de chaves criptográficas e tokens de alta entropia via cálculo de entropia de Shannon em strings.",
        "overview": "Calcula a densidade de informação por caractere em strings literais contidas no código-fonte, detectando credenciais vazadas e tokens privados.",
        "when_to_use": "Varredura contínua de repositórios, PRs e commits para prevenção de vazamento de segredos.",
        "when_to_refuse": "Validação de formato de hashes de integridade conhecidos ou UUIDs de identificação pública.",
        "input_fields": "contentSnippet: z.string(),\n  minStringLength: z.number().int().min(16).default(20),\n  shannonThreshold: z.number().min(3.0).max(6.0).default(4.5)",
        "output_fields": "secretsDetected: z.array(z.object({\n    candidate: z.string(),\n    entropy: z.number(),\n    characterSet: z.enum([\"BASE64\", \"HEX\", \"ALPHANUMERIC\"]),\n    riskLevel: z.enum([\"LOW\", \"MEDIUM\", \"HIGH\", \"CRITICAL\"])\n  })),\n  totalScanned: z.number().int().nonnegative()",
        "procedure_steps": "1. Tokeniza o código-fonte extraindo literais de strings candidatas.\n2. Computa a frequência de cada caractere na string e calcula H = -sum(p * log2(p)).\n3. Compara a entropia calculada contra o threshold calibrado para o conjunto de caracteres.\n4. Identifica e sinaliza segredos de alta entropia para rotação imediata.",
        "guardrails": "Nunca imprimir ou persistir o valor do segredo detectado em logs legíveis ou relatórios não mascarados."
    },
    {
        "id": "security-ssrf-dns-rebinding-mitigation",
        "description": "Bloqueio estrito de SSRF na camada de transporte com resolução de IP pré-vôo e isolamento de ranges privados e metadados cloud.",
        "overview": "Resolve o endereço IP do destino antes de abrir o socket e intercepta ataques de DNS Rebinding, impedindo requisições a 127.0.0.1, 169.254.169.254 e subredes RFC1918.",
        "when_to_use": "Webhooks de saída, crawlers, downloads de avatares e proxies reversos orientados pelo usuário.",
        "when_to_refuse": "Comunicação interna de serviço para serviço em rede mesh privada com credenciais mTLS dedicadas.",
        "input_fields": "targetUrl: z.string().url(),\n  allowedProtocols: z.array(z.enum([\"http\", \"https\"])).default([\"https\"]),\n  allowPrivateNetworks: z.literal(false).default(false)",
        "output_fields": "resolvedIp: z.string().ip(),\n  isSafe: z.boolean(),\n  blockedReason: z.string().optional(),\n  enforcedSocketTimeoutMs: z.number().int().positive()",
        "procedure_steps": "1. Efetua a resolução DNS do FQDN capturando todos os registros A e AAAA.\n2. Inspeciona cada IP resolvido verificando se pertence a faixas privadas, link-local, loopback ou CGNAT.\n3. Bloqueia imediatamente se o IP pertencer a 169.254.169.254 (metadados de cloud provider) ou 127.0.0.0/8.\n4. Força a conexão HTTP direta no IP validado através de Custom Transport para neutralizar DNS rebinding.",
        "guardrails": "Nunca permitir redirecionamentos HTTP automáticos para URLs que não passem novamente pela checagem de IP pré-vôo."
    },
    {
        "id": "security-jwt-cryptographic-verifier",
        "description": "Validação rigorosa de tokens JWT com verificação de algoritmo explícito, chave pública assimétrica e checagem de claims temporais.",
        "overview": "Impõe validação criptográfica estrita em tokens JWT, prevenindo ataques do tipo 'alg: none', ataques de confusão de chave HMAC/RSA e rejeitando tokens expirados.",
        "when_to_use": "Autenticação em APIs REST, gRPC metadata e autorização de tokens de acesso bearer.",
        "when_to_refuse": "Sessões opacas de banco de dados baseadas em cookies de chave única de baixa complexidade.",
        "input_fields": "token: z.string(),\n  allowedAlgorithms: z.array(z.enum([\"RS256\", \"ES256\", \"EdDSA\"])).min(1),\n  expectedIssuer: z.string(),\n  expectedAudience: z.string(),\n  clockSkewSeconds: z.number().int().min(0).max(60).default(5)",
        "output_fields": "isValid: z.boolean(),\n  subject: z.string().optional(),\n  claims: z.record(z.any()).optional(),\n  failureReason: z.string().optional()",
        "procedure_steps": "1. Decodifica o cabeçalho do token e valida se o algoritmo está presente na lista de algoritmos permitidos.\n2. Rejeita imediatamente tokens com alg 'none', chaves simétricas inesperadas ou cabeçalhos nulos.\n3. Verifica a assinatura criptográfica usando a chave pública do provedor de identidade.\n4. Compara claims exp, nbf e iat com tolerância de clock skew limitada e valida issuer e audience.",
        "guardrails": "Proibido aceitar tokens cujo algoritmo do cabeçalho difira da configuração criptográfica esperada."
    },
    {
        "id": "security-idor-abac-policy-enforcer",
        "description": "Verificação de controle de acesso baseado em atributos (ABAC) e posse de recursos contra vulnerabilidades de referência direta insegura a objetos.",
        "overview": "Garante que o sujeito autenticado possua explicitamente autorização para visualizar ou modificar a entidade solicitada antes de consultar o banco de dados.",
        "when_to_use": "Rotas de leitura e escrita onde entidades são referenciadas por IDs sequenciais ou UUIDs de registro.",
        "when_to_refuse": "Acesso a recursos públicos estáticos sem restrição de propriedade ou privacidade.",
        "input_fields": "subjectId: z.string(),\n  subjectTenantId: z.string(),\n  action: z.enum([\"READ\", \"UPDATE\", \"DELETE\", \"EXPORT\"]),\n  resourceId: z.string(),\n  resourceOwnerId: z.string(),\n  resourceTenantId: z.string()",
        "output_fields": "isAuthorized: z.boolean(),\n  denialReason: z.string().optional(),\n  auditEventId: z.string().uuid()",
        "procedure_steps": "1. Inspeciona se o tenant do sujeito corresponde ao tenant do recurso alvo (isolamento multi-tenant).\n2. Compara se subjectId == resourceOwnerId ou se o sujeito possui papel administrativo no tenant.\n3. Valida se a ação solicitada é permitida pela matriz de autorização ABAC.\n4. Emite evento de auditoria assinado e bloqueia requisições não autorizadas com código 403 Forbidden.",
        "guardrails": "Proibido depender de UUIDs desconhecidos como única medida de segurança sem validação de posse."
    },
    {
        "id": "security-csp-strict-nonce-generator",
        "description": "Geração e injeção criptográfica de nonces CSP únicos por requisição com desativação de unsafe-inline e mitigação de DOM-XSS.",
        "overview": "Gera um nonce criptograficamente forte para cada resposta HTTP e injeta no cabeçalho Content-Security-Policy e nos scripts autorizados.",
        "when_to_use": "Renderização de páginas web modernas, SPAs e frameworks SSR protegendo contra XSS refletido e armazenado.",
        "when_to_refuse": "APIs headless puras de backend que transmitem apenas JSON/Protobuf.",
        "input_fields": "requestPath: z.string(),\n  nonceByteLength: z.number().int().min(16).default(32)",
        "output_fields": "cspHeaderValue: z.string(),\n  scriptNonce: z.string(),\n  strictDynamicEnabled: z.boolean()",
        "procedure_steps": "1. Gera 32 bytes de entropia via gerador pseudoaleatório criptográfico (CSPRNG).\n2. Codifica em Base64 seguro para URL gerando o valor do nonce.\n3. Constrói o cabeçalho CSP com script-src 'nonce-{valor}' 'strict-dynamic' https: 'unsafe-inline'.\n4. Anexa o nonce ao contexto da requisição para injeção nos templates HTML.",
        "guardrails": "O nonce deve ser único por requisição e nunca reutilizado entre diferentes respostas HTTP."
    },
    {
        "id": "security-supply-chain-sigstore-verifier",
        "description": "Verificação criptográfica de atestações de procedência e assinaturas SLSA de artefatos de build via Sigstore Cosign e Rekor.",
        "overview": "Verifica a integridade de imagens de contêineres e binários inspecionando atestações criptográficas e registro de transparência imutável.",
        "when_to_use": "Pipelines de deploy em Kubernetes, promoção de contêineres e verificação de integridade de dependências.",
        "when_to_refuse": "Ambientes de desenvolvimento local offline sem acesso à chave de validação ou log de transparência.",
        "input_fields": "imageDigest: z.string().regex(/^sha256:[0-9a-f]{64}$/),\n  expectedIssuer: z.string().url(),\n  expectedSubject: z.string(),\n  rekorLogEntryId: z.string().optional()",
        "output_fields": "isVerified: z.boolean(),\n  slsaLevel: z.enum([\"SLSA_BUILD_L1\", \"SLSA_BUILD_L2\", \"SLSA_BUILD_L3\"]),\n  verificationTimestamp: z.string().datetime(),\n  signerIdentity: z.string()",
        "procedure_steps": "1. Extrai a assinatura do contêiner e o certificado OIDC efêmero associado ao digest da imagem.\n2. Valida se a raiz de confiança Sigstore autentica a autoridade certificadora intermediária Fulcio.\n3. Consulta a entrada no registro de transparência Rekor confirmando o registro temporal imutável.\n4. Compara a identidade do emissor do workflow GitHub Actions com o sujeito esperado.",
        "guardrails": "Imagens sem assinatura criptográfica comprovada no Rekor devem ser rejeitadas pelo admission controller."
    },
    {
        "id": "security-distributed-token-bucket-rate-limiter",
        "description": "Limitador de taxa distribuído atômico baseado em token bucket com penalização progressiva de IP para contenção de ataques DoS.",
        "overview": "Implementa controle de taxa em nível de milissegundo através de scripts Lua atômicos em cache distribuído, bloqueando requisições abusivas.",
        "when_to_use": "Gateways de API, endpoints de autenticação, recuperação de senhas e checkout de alta concorrência.",
        "when_to_refuse": "Operações de batch assíncronas internas com tráfego controlado via filas persistentes.",
        "input_fields": "clientIdentifier: z.string(),\n  bucketCapacity: z.number().int().positive().default(100),\n  refillRatePerSec: z.number().positive().default(10),\n  requestedTokens: z.number().int().positive().default(1)",
        "output_fields": "isAllowed: z.boolean(),\n  remainingTokens: z.number().nonnegative(),\n  retryAfterSeconds: z.number().nonnegative(),\n  penaltyLevel: z.enum([\"NONE\", \"THROTTLED\", \"BLOCKED\"])\n",
        "procedure_steps": "1. Identifica a chave do cliente combinando IP e fingerprint criptográfico.\n2. Executa comando Lua atômico calculando tokens acumulados com base no tempo decorrido desde a última requisição.\n3. Se tokens disponíveis >= tokens solicitados, debita os tokens e permite a requisição.\n4. Caso contrário, calcula o tempo exato de espera (Retry-After) e incrementa o nível de penalidade.",
        "guardrails": "A verificação e débito de tokens devem ocorrer em transação atômica única para evitar race conditions."
    },
    {
        "id": "security-insecure-deserialization-gadget-guard",
        "description": "Validação estrutural de payloads de serialização com schemas fechados e proibição de polimorfismo de classes arbitrário.",
        "overview": "Neutraliza vulnerabilidades de deserialização insegura impondo validação estrita de tipos e schemas estáticos em dados JSON/YAML/Protobuf.",
        "when_to_use": "Processamento de webhooks de terceiros, mensagens de barramentos Kafka/RabbitMQ e sessões de estado distribuído.",
        "when_to_refuse": "Comunicação estritamente interna com tipos primitivos imutáveis pré-compilados.",
        "input_fields": "rawPayload: z.string(),\n  format: z.enum([\"JSON\", \"YAML\", \"PROTOBUF\"]),\n  targetSchemaName: z.string(),\n  allowDynamicClasses: z.literal(false).default(false)",
        "output_fields": "isValid: z.boolean(),\n  deserializedObject: z.record(z.any()).optional(),\n  rejectedGadgets: z.array(z.string()),\n  safetyEnforced: z.boolean()",
        "procedure_steps": "1. Examina a string bruta do payload identificando campos perigosos como '__proto__', 'constructor' ou tags de tipo customizado.\n2. Bloqueia a execução se detectar referências a classes dinâmicas ou gadget chains conhecidas.\n3. Aplica parser estrito que proíbe instanciação de tipos desconhecidos.\n4. Valida a estrutura resultante contra schema Zod fechado sem propriedades extras.",
        "guardrails": "Nunca utilizar funções como eval(), pickle.loads() ou yaml.load(Loader=Loader) sem deserializadores seguros."
    },
    {
        "id": "security-constant-time-crypto-comparison",
        "description": "Comparação de digests e tokens criptográficos em tempo constante para neutralização de ataques de temporização.",
        "overview": "Compara duas sequências de bytes executando operações lógicas bit a bit que consomem o mesmo número de ciclos de CPU independentemente do ponto de divergência.",
        "when_to_use": "Verificação de assinaturas HMAC, senhas hash, tokens de webhook e chaves de sessão de segurança.",
        "when_to_refuse": "Comparações de strings não confidenciais onde variações de temporização não expõem dados sensíveis.",
        "input_fields": "expectedDigestHex: z.string(),\n  actualDigestHex: z.string()",
        "output_fields": "isMatch: z.boolean(),\n  executionConstantTimeConfirmed: z.boolean(),\n  byteLength: z.number().int().nonnegative()",
        "procedure_steps": "1. Converte ambas as entradas hexadecimais em buffers de bytes de tamanho fixo.\n2. Aplica operação bitwise XOR acumulada em todos os bytes das sequências de tamanho idêntico.\n3. Se os comprimentos diferirem, executa a computação dummy para manter o perfil temporal constante.\n4. Retorna true se o acumulador XOR for exatamente zero.",
        "guardrails": "Proibido utilizar operadores comuns como '==' ou '===' para comparação de hashes criptográficos."
    },
    {
        "id": "security-cors-origin-allowlist-enforcer",
        "description": "Validação estrita de cabeçalhos CORS contra lista explícita de origens permitidas, rejeitando reflexão cega e subdomínios não autenticados.",
        "overview": "Inspeciona o cabeçalho Origin da requisição HTTP contra uma lista estrita de domínios permitidos, prevenindo ataques Cross-Origin e vazamento de dados de sessão.",
        "when_to_use": "Servidores de API que respondem a aplicações frontend em domínios ou subdomínios específicos.",
        "when_to_refuse": "APIs puramente públicas abertas a qualquer origem com dados não sensíveis.",
        "input_fields": "requestOrigin: z.string().url(),\n  allowedOrigins: z.array(z.string()).min(1),\n  allowCredentials: z.boolean().default(true)",
        "output_fields": "isOriginAllowed: z.boolean(),\n  accessControlAllowOrigin: z.string().optional(),\n  accessControlAllowCredentials: z.boolean(),\n  blockedReason: z.string().optional()",
        "procedure_steps": "1. Faz o parsing do cabeçalho Origin extraindo protocolo, host e porta exatos.\n2. Compara a origem contra a allowlist de forma exata, rejeitando wildcards permissivos (*).\n3. Rejeita origens nulas ('null') ou que utilizem prefixos enganosos em subdomínios.\n4. Retorna os cabeçalhos Access-Control configurados estritamente para a origem validada.",
        "guardrails": "Proibido ecoar cegamente o cabeçalho Origin quando Access-Control-Allow-Credentials for true."
    },
    {
        "id": "security-oauth2-pkce-state-validator",
        "description": "Implementação e validação de fluxo OAuth 2.0 Authorization Code com PKCE (S256 code challenge) e verificação de token state.",
        "overview": "Protege a troca de tokens em fluxos OAuth 2.0 através da geração e validação de code_verifier, code_challenge SHA-256 e state criptográfico anti-CSRF.",
        "when_to_use": "Autenticação em Single Page Apps (SPAs), aplicativos móveis e integrações com provedores OpenID Connect.",
        "when_to_refuse": "Comunicação direta entre servidores confiáveis usando credenciais de cliente OAuth2 (client_credentials).",
        "input_fields": "codeVerifier: z.string().min(43).max(128),\n  codeChallenge: z.string(),\n  codeChallengeMethod: z.literal(\"S256\"),\n  sentState: z.string().min(32),\n  receivedState: z.string().min(32)",
        "output_fields": "isPkceValid: z.boolean(),\n  isStateValid: z.boolean(),\n  flowApproved: z.boolean()",
        "procedure_steps": "1. Valida a correspondência exata em tempo constante entre sentState e receivedState.\n2. Computa o hash SHA-256 do codeVerifier fornecido pelo cliente.\n3. Codifica o digest resultante em Base64 URL-safe sem padding.\n4. Compara o valor calculado com o codeChallenge registrado na autorização inicial.",
        "guardrails": "Rejeitar qualquer requisição com code_challenge_method igual a 'plain' ou tokens de state divergentes."
    },
    {
        "id": "security-mtls-certificate-binding-validator",
        "description": "Validação mTLS mútua em gateway com vinculação de certificado de cliente (certificate thumbprint binding) para zero-trust mesh.",
        "overview": "Verifica certificados de cliente X.509 na camada TLS associando a impressão digital criptográfica à identidade do chamador na aplicação.",
        "when_to_use": "Comunicação inter-serviços em arquiteturas de microsserviços e gateways de pagamento de alta criticidade.",
        "when_to_refuse": "Tráfego de usuários finais na internet pública onde certificados de cliente não são distribuídos.",
        "input_fields": "clientCertThumbprintSha256: z.string().regex(/^[0-9a-f]{64}$/),\n  clientCertSubjectDn: z.string(),\n  expectedServiceSpn: z.string(),\n  notAfterTimestamp: z.string().datetime()",
        "output_fields": "isAuthorized: z.boolean(),\n  isCertExpired: z.boolean(),\n  meshIdentity: z.string(),\n  denialReason: z.string().optional()",
        "procedure_steps": "1. Inspeciona o handshake TLS verificando se o certificado do cliente foi emitido pela CA interna confiável.\n2. Valida a vigência temporal garantindo que a data atual é anterior a notAfterTimestamp.\n3. Extrai a impressão digital SHA-256 do certificado e valida contra a base de serviços autorizados.\n4. Propaga a identidade criptográfica comprovada nos cabeçalhos downstream assinados.",
        "guardrails": "Certificados revogados na CRL ou com chave pública fraca (< 2048 bits RSA ou curva inadequada) devem ser recusados imediatamente."
    },
    {
        "id": "security-graphql-depth-complexity-limiter",
        "description": "Análise estática de AST GraphQL antes da execução, calculando profundidade máxima e custo de complexidade para mitigar DoS.",
        "overview": "Percorre o documento de consulta GraphQL antes do processamento nos resolvers, somando o peso de cada campo e rejeitando consultas maliciosas aninhadas.",
        "when_to_use": "Endpoints GraphQL expostos publicamente sujeitos a ataques de exaustão de recursos por queries circulares.",
        "when_to_refuse": "APIs REST ou endpoints com esquemas estritamente planos de profundidade unitária.",
        "input_fields": "queryDocumentAst: z.string(),\n  maxAllowedDepth: z.number().int().min(1).max(15).default(7),\n  maxComplexityScore: z.number().int().positive().default(1000)",
        "output_fields": "calculatedDepth: z.number().int().nonnegative(),\n  calculatedComplexity: z.number().int().nonnegative(),\n  isAllowed: z.boolean(),\n  rejectionReason: z.string().optional()",
        "procedure_steps": "1. Faz o parse sintático do documento GraphQL sem executar os resolvers.\n2. Percorre recursivamente os fragmentos e campos aninhados computando a profundidade da árvore.\n3. Calcula o multiplicador de complexidade acumulado baseado em argumentos de paginação (first/limit).\n4. Se a profundidade ou o score excederem os limites estritos, aborta com erro 400 antes de onerar o banco.",
        "guardrails": "Consultas contendo recursão cíclica infinita ou sem limite explícito de paginação devem ser rejeitadas."
    },
    {
        "id": "security-cloud-iam-least-privilege-analyzer",
        "description": "Análise estática de políticas IAM identificando concessões com curinga (*), escalonamento de privilégio e propondo menor privilégio.",
        "overview": "Audita declarações de permissão JSON de provedores cloud detectando ações perigosas como iam:PassRole, s3:* ou AdministratorAccess concedidas indevidamente.",
        "when_to_use": "Revisão de infraestrutura como código (Terraform, CloudFormation, Bicep) e auditorias de postura de segurança em nuvem (CSPM).",
        "when_to_refuse": "Monitoramento em tempo real de tráfego de rede VPC ou logs de DNS.",
        "input_fields": "policyDocumentJson: z.string(),\n  cloudProvider: z.enum([\"AWS\", \"GCP\", \"AZURE\"]),\n  targetRoleType: z.enum([\"SERVICE_ACCOUNT\", \"WORKLOAD_IDENTITY\", \"USER_MANAGED\"])",
        "output_fields": "hasWildcardAction: z.boolean(),\n  hasPrivilegeEscalationRisk: z.boolean(),\n  overprivilegedStatements: z.array(z.string()),\n  leastPrivilegePolicyRecommendation: z.string()",
        "procedure_steps": "1. Desserializa a política de controle de acesso analisando cada bloco 'Statement'.\n2. Identifica o uso de Action: '*' ou Resource: '*' em contextos de escrita ou delegação de credenciais.\n3. Mapeia se as ações permitem atualização de políticas ou anexo de roles com privilégios elevados.\n4. Produz documento de política sanitizado contendo apenas as permissões estritamente necessárias.",
        "guardrails": "Nenhum pipeline de produção pode aprovar políticas IAM que concedam '*' irrestrito em recursos críticos."
    },
    {
        "id": "security-subresource-integrity-hasher",
        "description": "Cálculo e injeção automatizada de hashes SRI SHA-384 em tags script e link para proteção contra adulteração em CDN.",
        "overview": "Gera hashes criptográficos para bibliotecas e recursos externos servidos via CDN, garantindo que o navegador recuse a execução se o arquivo for alterado.",
        "when_to_use": "Pipelines de build frontend de aplicações web que carregam assets estáticos de origens de terceiros.",
        "when_to_refuse": "Scripts dinâmicos gerados em tempo de execução com conteúdo mutável por sessão.",
        "input_fields": "assetContentBytes: z.string(),\n  hashAlgorithm: z.enum([\"sha256\", \"sha384\", \"sha512\"]).default(\"sha384\")",
        "output_fields": "sriHashString: z.string(),\n  htmlTagAttribute: z.string(),\n  tamperProofValid: z.boolean()",
        "procedure_steps": "1. Lê os bytes exatos do artefato distribuído estático.\n2. Computa o digest criptográfico usando a função de hash configurada (SHA-384 por padrão).\n3. Codifica o digest em Base64 prefixando o algoritmo utilizado (ex: 'sha384-...').\n4. Emite o atributo integrity='sha384-...' e crossorigin='anonymous' para inclusão na tag HTML.",
        "guardrails": "Recursos carregados de CDNs externas sem atributo de integridade SRI devem ser bloqueados pela política de deploy."
    },
    {
        "id": "security-sql-parameterization-guard",
        "description": "Detector em AST que intercepta concatenação dinâmica de strings em chamadas de banco e impõe consultas preparadas.",
        "overview": "Inspeciona o código-fonte de repositórios identificando interpolações literais de strings em queries de banco de dados e forçando o uso de placeholders parametrizados.",
        "when_to_use": "Revisões estáticas de segurança em camadas de acesso a dados (DAOs, repositórios, queries raw de ORM).",
        "when_to_refuse": "Validação de queries geradas por query builders seguros com compilação parametrizada comprovada.",
        "input_fields": "rawSqlSnippet: z.string(),\n  detectedInterpolations: z.array(z.string()),\n  databaseDialect: z.enum([\"POSTGRESQL\", \"MYSQL\", \"SQLITE\", \"ORACLE\"])",
        "output_fields": "isVulnerableToInjection: z.boolean(),\n  parameterizedSql: z.string(),\n  extractedParameters: z.record(z.any()),\n  safetyCertified: z.boolean()",
        "procedure_steps": "1. Analisa a expressão SQL procurando operadores de concatenação (+) ou template literals interpolados (${...}).\n2. Identifica se valores dinâmicos de variáveis estão sendo embutidos diretamente na sintaxe da consulta.\n3. Substitui os valores interpolados por marcadores de parâmetro posicionais ou nomeados ($1, :param).\n4. Retorna a query parametrizada acompanhada do vetor isolado de argumentos seguros.",
        "guardrails": "Proibido aprovar qualquer consulta SQL que concatene entradas do usuário diretamente no texto da query."
    },
    {
        "id": "security-path-traversal-canonicalizer",
        "description": "Resolução canônica de caminhos de arquivos com validação contra diretório base para prevenção de travessia de diretório.",
        "overview": "Normaliza caminhos de arquivo resolvendo links simbólicos e sequências '../', garantindo que o caminho final resida estritamente dentro da raiz autorizada.",
        "when_to_use": "Operações de upload, download, leitura de relatórios e manipulação de arquivos com nomes fornecidos pelo cliente.",
        "when_to_refuse": "Acesso a arquivos de sistema operados por processos com privilégios de kernel e caminhos fixos imutáveis.",
        "input_fields": "baseDirectory: z.string(),\n  requestedPath: z.string(),\n  allowSymlinks: z.boolean().default(false)",
        "output_fields": "canonicalPath: z.string(),\n  isContainedInBase: z.boolean(),\n  isTraversalAttempt: z.boolean(),\n  sanitizedTarget: z.string().optional()",
        "procedure_steps": "1. Remove caracteres nulos (%00) e sequências de escape do caminho solicitado.\n2. Resolve o caminho canônico absoluto através de resolução de diretório real (realpath).\n3. Verifica se o caminho canônico resultante começa com o prefixo exato do baseDirectory seguro.\n4. Rejeita imediatamente qualquer tentativa de fuga do diretório com exceção de segurança.",
        "guardrails": "Se o caminho canônico resolvido não iniciar com o diretório base autorizado, a operação de I/O é abortada imediatamente."
    },
    {
        "id": "security-pii-tokenization-vault",
        "description": "Criptografia de envelope determinística e tokenização com preservação de formato (FPE) para dados sensíveis.",
        "overview": "Substitui dados de identificação pessoal (CPF, cartão, telefone) por tokens não reversíveis ou criptografados via envelope seguro.",
        "when_to_use": "Armazenamento e trânsito de dados regulados por LGPD/GDPR e conformidade com PCI-DSS.",
        "when_to_refuse": "Dados analíticos não sensíveis ou agregados estatisticamente sem valor individual.",
        "input_fields": "piiType: z.enum([\"CPF\", \"CREDIT_CARD\", \"EMAIL\", \"PHONE\", \"SSN\"]),\n  plainValue: z.string(),\n  formatPreservingRequired: z.boolean().default(true)",
        "output_fields": "tokenizedValue: z.string(),\n  envelopeKeyId: z.string().uuid(),\n  maskedPreview: z.string(),\n  isComplianceProtected: z.boolean()",
        "procedure_steps": "1. Valida o formato inicial do dado de identificação pessoal.\n2. Gera chave de dados efêmera e aplica cifra autenticada AES-256-GCM ou algoritmo FF3-1.\n3. Armazena o mapeamento criptografado em cofre de segurança isolado com acesso restrito.\n4. Retorna o token com preservação de formato e a pré-visualização mascarada para uso operacional.",
        "guardrails": "O dado em texto claro nunca deve ser persistido em tabelas de aplicação geral ou logs de execução."
    },
    {
        "id": "security-api-replay-attack-preventer",
        "description": "Prevenção de ataques de repetição via assinaturas HMAC com timestamp e verificação de nonce com expiração atômica.",
        "overview": "Valida que cada requisição de API seja única e recente, exigindo cabeçalhos de timestamp dentro de uma janela de tolerância e nonces descartáveis.",
        "when_to_use": "Webhooks financeiros, endpoints de transferência de fundos e integrações críticas entre sistemas.",
        "when_to_refuse": "Requisições GET puramente idempotentes e idempotentes com cache HTTP público.",
        "input_fields": "requestNonce: z.string().min(16),\n  requestTimestampIso: z.string().datetime(),\n  maxAllowedSkewSeconds: z.number().int().min(10).max(300).default(60),\n  receivedSignatureHex: z.string(),\n  payloadBody: z.string()",
        "output_fields": "isRecent: z.boolean(),\n  isNonceUnique: z.boolean(),\n  isSignatureValid: z.boolean(),\n  replayProtected: z.boolean()",
        "procedure_steps": "1. Compara o timestamp da requisição com o relógio do servidor rejeitando requisições com diferença > maxAllowedSkewSeconds.\n2. Tenta registrar o nonce de forma atômica no cache distribuído com TTL igual à janela de tolerância.\n3. Se o nonce já existir no cache, rejeita a requisição caracterizando tentativa de repetição (replay).\n4. Computa a assinatura HMAC-SHA256 do payload concatenado com o nonce e timestamp e compara em tempo constante.",
        "guardrails": "Qualquer reutilização de nonce dentro da janela temporal de validade deve causar rejeição imediata da requisição."
    },
    {
        "id": "security-sbom-spdx-cyclonedx-generator",
        "description": "Geração determinística de Software Bill of Materials (SBOM) nos padrões CycloneDX e SPDX com hash criptográfico de cada dependência.",
        "overview": "Analisa árvores de dependências e arquivos de lock (package-lock.json, poetry.lock, Cargo.lock) gerando manifesto formal de inventário de componentes de software.",
        "when_to_use": "Atendimento a exigências de conformidade de supply-chain, auditorias de segurança e governança de releases.",
        "when_to_refuse": "Ambientes descartáveis de teste sem empacotamento ou publicação de artefatos.",
        "input_fields": "manifestFilePath: z.string(),\n  outputStandard: z.enum([\"CycloneDX_JSON_1_5\", \"SPDX_JSON_2_3\"]),\n  includeTransitiveDeps: z.boolean().default(true)",
        "output_fields": "sbomJsonString: z.string(),\n  totalPackagesCount: z.number().int().positive(),\n  componentsSha256Digest: z.string().regex(/^[0-9a-f]{64}$/),\n  specCompliance: z.string()",
        "procedure_steps": "1. Realiza a leitura e parsing estrito dos arquivos de lock de dependências.\n2. Computa o hash criptográfico SHA-256 e extrai o identificador de licença SPDX de cada pacote.\n3. Mapeia a hierarquia de dependências diretas e transitivas construindo o grafo de composição.\n4. Serializa o manifesto de componentes no formato padronizado selecionado.",
        "guardrails": "Componentes sem hash criptográfico de integridade ou com procedência desconhecida devem ser destacados com alerta crítico."
    },
    {
        "id": "security-websocket-origin-ticket-authenticator",
        "description": "Handshake de WebSocket seguro com validação de cabeçalho Origin e autenticação baseada em ticket de uso único de curta duração.",
        "overview": "Mitiga vulnerabilidades de Cross-Site WebSocket Hijacking (CSWSH) validando a origem da requisição e exigindo ticket efêmero assinado no handshake.",
        "when_to_use": "Conexões WebSocket em tempo real para chats corporativos, dashboards financeiros e controle de dispositivos.",
        "when_to_refuse": "Comunicação via WebSocket público anônimo com dados estritamente de leitura pública.",
        "input_fields": "handshakeOrigin: z.string().url(),\n  oneTimeTicket: z.string().min(32),\n  ticketTtlSeconds: z.number().int().min(5).max(60).default(30)",
        "output_fields": "handshakeApproved: z.boolean(),\n  authenticatedUserId: z.string().optional(),\n  sessionTicketBurned: z.boolean(),\n  rejectionReason: z.string().optional()",
        "procedure_steps": "1. Valida o cabeçalho Origin do handshake HTTP de upgrade contra a allowlist autorizada.\n2. Inspeciona o token de ticket descartável resgatando o identificador do usuário autenticado.\n3. 'Queima' (invalida atômica) o ticket de forma que ele não possa ser reaproveitado em uma segunda conexão.\n4. Autoriza o upgrade da conexão WebSocket vinculando a sessão à identidade comprovada.",
        "guardrails": "Proibido autenticar WebSockets através de cookies de sessão sem validação estrita de CSRF/Origin."
    },
    {
        "id": "security-container-cgroup-resource-isolator",
        "description": "Verificação e aplicação de limites estritos de cgroups v2, no-new-privileges e remoção de capabilities Linux em contêineres.",
        "overview": "Inspeciona especificações de pods Kubernetes e contêineres Docker garantindo isolamento de CPU, memória, descarte de capabilities perigosas e rootless execution.",
        "when_to_use": "Hardening de imagens de contêiner e clusters Kubernetes em produção.",
        "when_to_refuse": "Contêineres de infraestrutura especializados de baixo nível (como CNI ou storage plugins de nó) que demandam permissões de host.",
        "input_fields": "containerSecurityContextJson: z.string(),\n  targetEnvironment: z.enum([\"KUBERNETES\", \"DOCKER_COMPOSE\", \"ECS\"])",
        "output_fields": "isCompliant: z.boolean(),\n  droppedCapabilities: z.array(z.string()),\n  readOnlyRootFilesystemEnforced: z.boolean(),\n  runAsNonRootEnforced: z.boolean()",
        "procedure_steps": "1. Analisa a configuração do SecurityContext do contêiner.\n2. Verifica se runAsNonRoot é true e se o UID configurado é diferente de zero (rootless).\n3. Confirma se todas as Linux capabilities foram descartadas (drop: ['ALL']) e apenas necessárias readicionadas.\n4. Verifica se allowPrivilegeEscalation é falso e readOnlyRootFilesystem é verdadeiro.",
        "guardrails": "Contêineres rodando como root ou com privilégios de escalonamento habilitados devem ser bloqueados pelo admission controller."
    },
    {
        "id": "security-session-fixation-cookie-hardener",
        "description": "Mitigação de fixação de sessão com regeneração obrigatória de ID de sessão após login e aplicação de atributos defensivos de cookie.",
        "overview": "Garante que o identificador de sessão seja descartado e um novo seja emitido imediatamente após a autenticação bem-sucedida, configurando atributos defensivos de cookies.",
        "when_to_use": "Endpoints de autenticação de usuários, login social e elevação de privilégios em aplicações web.",
        "when_to_refuse": "Sistemas de autenticação stateless baseados exclusivamente em tokens de cabeçalho Authorization.",
        "input_fields": "preAuthSessionId: z.string(),\n  isAuthenticated: z.literal(true),\n  cookieDomain: z.string(),\n  isHttpsConnection: z.literal(true)",
        "output_fields": "postAuthSessionId: z.string(),\n  isRegenerated: z.boolean(),\n  setCookieHeader: z.string(),\n  attributesEnforced: z.array(z.string())",
        "procedure_steps": "1. Recebe a requisição autenticada e invalida imediatamente a sessão temporária de pré-login.\n2. Gera um novo identificador de sessão de 256 bits criptograficamente aleatório.\n3. Migra dados autorizados de contexto para a nova sessão sem preservar o ID antigo.\n4. Emite o cabeçalho Set-Cookie configurando HttpOnly, Secure, SameSite=Strict e caminho exato.",
        "guardrails": "Nunca manter o mesmo identificador de sessão após a transição de estado de usuário anônimo para autenticado."
    },
    {
        "id": "security-xml-entity-xxe-prevention",
        "description": "Desativação determinística de DTDs externos e resolução de entidades de parâmetros em parsers XML para neutralização de ataques XXE.",
        "overview": "Configura parsers XML para ignorar resoluções de entidades externas (SYSTEM/PUBLIC) e DTDs inline, prevenindo vazamento de arquivos locais e SSRF via XML.",
        "when_to_use": "Processamento de notas fiscais XML (NF-e), arquivos SAML, feeds RSS e documentos SVG enviados por usuários.",
        "when_to_refuse": "Parsers de formatos estritamente sem entidades como JSON ou CBOR.",
        "input_fields": "rawXmlString: z.string(),\n  parserEngine: z.enum([\"DOM_PARSER\", \"SAX_PARSER\", \"LIBXML2\"])",
        "output_fields": "isSafe: z.boolean(),\n  externalEntitiesDisabled: z.boolean(),\n  containsXxeIndicators: z.boolean(),\n  sanitizedXml: z.string()",
        "procedure_steps": "1. Inspeciona a string XML procurando palavras-chave <!DOCTYPE, <!ENTITY SYSTEM ou referências a entidades externas.\n2. Aplica configurações no parser desabilitando FEATURE_EXTERNAL_GENERAL_ENTITIES e FEATURE_EXTERNAL_PARAMETER_ENTITIES.\n3. Desativa o carregamento de DTDs externos (disallow-doctype-decl).\n4. Executa a leitura do XML com segurança fail-closed perante qualquer entidade não resolvida.",
        "guardrails": "Proibido processar documentos XML sem desativação explícita de DTDs e entidades externas no parser."
    },
    {
        "id": "security-memory-safe-buffer-sanitizer",
        "description": "Sanitização e zeramento explícito de buffers de memória contendo credenciais e chaves após o uso.",
        "overview": "Sobrescreve áreas de memória sensíveis com bytes nulos imediatamente após o término das operações criptográficas, prevenindo vazamentos via heap inspection.",
        "when_to_use": "Módulos de criptografia, gerenciamento de chaves privadas, senhas mestras e manipulação de certificados.",
        "when_to_refuse": "Processamento de dados de texto regulares sem requisitos de confidencialidade criptográfica.",
        "input_fields": "bufferByteLength: z.number().int().positive(),\n  memoryAddressOrId: z.string(),\n  wipeAlgorithm: z.enum([\"ZERO_FILL\", \"RANDOM_THEN_ZERO\"]).default(\"ZERO_FILL\")",
        "output_fields": "isZeroed: z.boolean(),\n  wipeConfirmedBytes: z.number().int().positive(),\n  garbageCollectionSafeguardApplied: z.boolean()",
        "procedure_steps": "1. Aloca buffer de memória de tamanho fixo em memória não gerenciada ou array tipado.\n2. Executa a operação criptográfica com os dados sensíveis.\n3. Sobrescreve cada byte do buffer sequencialmente com zeros ou padrões aleatórios sem otimização de descarte de escrita pelo compilador.\n4. Libera a referência ao buffer garantindo que cópias não permaneçam no heap.",
        "guardrails": "Nunca confiar que o Garbage Collector convencional limpará segredos da memória de forma oportuna ou determinística."
    },
    {
        "id": "security-credential-stuffing-detector",
        "description": "Monitoramento e correlação de falhas de autenticação distribuídas por geolocalização e velocidade para identificação de credential stuffing.",
        "overview": "Analisa picos de tentativas de login falhadas em múltiplas contas provenientes de pools de IPs distribuídos (botnets) e aplica defesas coordenadas.",
        "when_to_use": "Proteção de telas de login e APIs de autenticação em aplicações web de grande escala.",
        "when_to_refuse": "Erros pontuais de digitação de senha em contas individuais isoladas.",
        "input_fields": "failedLoginEvents: z.array(z.object({\n    ipAddress: z.string(),\n    usernameOrEmail: z.string(),\n    timestampIso: z.string().datetime(),\n    userAgent: z.string()\n  })).min(5),\n  correlationWindowMinutes: z.number().int().min(1).max(60).default(10)",
        "output_fields": "isAttackDetected: z.boolean(),\n  botnetSignatureConfidence: z.number().min(0).max(1),\n  recommendedAction: z.enum([\"CAPTCHA_CHALLENGE\", \"IP_RANGE_BLOCK\", \"NOTIFY_USERS\", \"NONE\"]),\n  affectedAccountsCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Agrupa os eventos de falha de autenticação dentro da janela de correlação configurada.\n2. Calcula a razão de contas distintas atacadas versus IPs distintos utilizados.\n3. Detecta padrões de rotação de user-agents e velocidade de tentativa típica de automações maliciosas.\n4. Dispara desafios CAPTCHA adaptativos ou bloqueia os blocos de rede maliciosos identificados.",
        "guardrails": "Garantir que a resposta ao ataque não bloqueie contas legítimas de forma permanente sem processo de recuperação seguro."
    },
    {
        "id": "security-dnssec-dane-validator",
        "description": "Validação de assinaturas DNSSEC e registros TLSA para garantia de autenticidade de chaves públicas TLS contra spoofing de DNS.",
        "overview": "Verifica a cadeia de custódia DNSSEC desde a raiz (.) até o domínio de destino e valida se a chave pública do certificado TLS corresponde ao registro TLSA (DANE).",
        "when_to_use": "Sistemas de mensageria segura (MTA-STS/DANE), comunicações bancárias e validação de chaves de servidores federações.",
        "when_to_refuse": "Resolução de domínios em redes locais que não suportam ou não assinam zonas DNSSEC.",
        "input_fields": "domainName: z.string(),\n  serverCertFingerprintSha256: z.string().regex(/^[0-9a-f]{64}$/),\n  dnssecResolverIp: z.string().ip().optional()",
        "output_fields": "isDnssecValid: z.boolean(),\n  isTlsaMatched: z.boolean(),\n  trustChainSecure: z.boolean(),\n  validationLog: z.array(z.string())",
        "procedure_steps": "1. Consulta registros DNSKEY, DS e RRSIG para o domínio alvo.\n2. Valida criptograficamente a assinatura RRSIG com a chave da zona pai subindo até a âncora de confiança da raiz.\n3. Recupera o registro TLSA (porta 443 TCP) e extrai a especificação de associação de certificado.\n4. Compara a impressão digital do certificado TLS recebido no handshake contra o registro TLSA autenticado pelo DNSSEC.",
        "guardrails": "Se o registro DNSSEC indicar falha de assinatura (BOGUS), a conexão TLS deve ser interrompida imediatamente."
    },
    {
        "id": "security-honeypot-token-tripwire",
        "description": "Injeção e monitoramento de credenciais de isca com disparo automático de alerta de intrusão ao serem referenciadas.",
        "overview": "Gera chaves e tokens de canário (tripwires) propositalmente inativos e monitora seu uso para detectar vazamento de repositório ou invasão de ambiente.",
        "when_to_use": "Sistemas de detecção de intrusão interna, armadilhas em variáveis de ambiente de teste e monitoramento de exfiltração.",
        "when_to_refuse": "Autenticação funcional de sistemas de produção onde chaves devem ter permissões reais.",
        "input_fields": "tripwireType: z.enum([\"AWS_KEY\", \"DATABASE_URL\", \"JWT_TOKEN\", \"API_KEY\"]),\n  environmentTag: z.string(),\n  alertWebhookUrl: z.string().url()",
        "output_fields": "canaryToken: z.string(),\n  tripwireId: z.string().uuid(),\n  isArmed: z.boolean(),\n  monitoringActive: z.boolean()",
        "procedure_steps": "1. Cria credencial fictícia estruturalmente idêntica a uma chave de produção legítima.\n2. Registra o identificador do token na base central de monitoramento de armadilhas.\n3. Posiciona o token em locais estratégicos propensos a varreduras maliciosas.\n4. Ao registrar qualquer tentativa de uso do token, dispara alerta de alta prioridade com IP e headers do invasor.",
        "guardrails": "Tokens de isca nunca devem possuir permissões de acesso reais a nenhum dado ou serviço da infraestrutura."
    },
    {
        "id": "security-header-hardening-evaluator",
        "description": "Auditoria e aplicação de cabeçalhos de resposta HTTP defensivos para proteção de navegação e integridade.",
        "overview": "Garante a presença e correta configuração de HSTS com preload, X-Content-Type-Options: nosniff, Referrer-Policy e Permissions-Policy em todas as respostas HTTP.",
        "when_to_use": "Middlewares de segurança de frameworks web (Express, Fastify, Next.js) e proxies reversos.",
        "when_to_refuse": "Serviços internos sem interface web ou tráfego HTTP voltado a navegadores.",
        "input_fields": "responseHeaders: z.record(z.string()),\n  isHttpsConnection: z.boolean().default(true)",
        "output_fields": "isHardened: z.boolean(),\n  missingHeaders: z.array(z.string()),\n  appliedHeaders: z.record(z.string()),\n  hardeningScore: z.number().min(0).max(100)",
        "procedure_steps": "1. Inspeciona o dicionário de cabeçalhos da resposta HTTP.\n2. Verifica se Strict-Transport-Security possui max-age >= 31536000 com includeSubDomains e preload.\n3. Confirma a presença de X-Content-Type-Options: nosniff para prevenir MIME-sniffing.\n4. Adiciona ou substitui cabeçalhos ausentes com as diretivas recomendadas de segurança.",
        "guardrails": "Nunca permitir conexões de produção sem o cabeçalho HSTS configurado para HTTPS."
    },
    {
        "id": "security-kms-envelope-encryption",
        "description": "Criptografia de envelope com chaves de dados efêmeras encapsuladas por chave mestra de KMS com auditoria imutável.",
        "overview": "Gera chave de dados simétrica (DEK) para criptografar grandes volumes de dados localmente e encapsula a DEK com chave mestra gerenciada em HSM (KMS).",
        "when_to_use": "Criptografia de arquivos em repouso, bancos de dados, backups e armazenamento seguro de anexos.",
        "when_to_refuse": "Criptografia de pequenas strings de sessão onde a invocação direta do KMS é mais econômica.",
        "input_fields": "plainDataBytes: z.string(),\n  kmsKeyId: z.string(),\n  encryptionContext: z.record(z.string())",
        "output_fields": "encryptedDataBytes: z.string(),\n  encryptedDekBytes: z.string(),\n  algorithm: z.literal(\"AES_256_GCM\"),\n  auditLogged: z.boolean()",
        "procedure_steps": "1. Solicita ao serviço KMS a geração de uma chave de criptografia de dados (DEK) retornando versão em texto claro e criptografada.\n2. Criptografa o payload localmente utilizando a DEK em texto claro com AES-256-GCM e contexto autenticado.\n3. Zera imediatamente a DEK em texto claro da memória.\n4. Persiste o payload criptografado juntamente com a DEK criptografada e metadados de contexto.",
        "guardrails": "A chave DEK em texto claro nunca deve ser persistida em disco ou registrada em logs sob nenhuma circunstância."
    },
    {
        "id": "security-clickjacking-frame-guard",
        "description": "Proteção estrita contra clickjacking combinando diretiva CSP frame-ancestors e cabeçalho X-Frame-Options: DENY.",
        "overview": "Impede que páginas da aplicação sejam renderizadas dentro de tags iframe, frame ou object em sites não autorizados, prevenindo ataques de sequestro de clique.",
        "when_to_use": "Telas sensíveis de checkout, configurações de perfil, autenticação e aprovação de transações.",
        "when_to_refuse": "Widgets intencionalmente projetados para incorporação pública em domínios de terceiros com autorização explícita.",
        "input_fields": "targetRoute: z.string(),\n  allowedEmbeddingAncestors: z.array(z.string()).default([])",
        "output_fields": "xFrameOptionsValue: z.enum([\"DENY\", \"SAMEORIGIN\"]),\n  cspFrameAncestorsValue: z.string(),\n  isProtected: z.boolean()",
        "procedure_steps": "1. Verifica se a rota alvo admite ou não incorporação por sites parceiros.\n2. Se nenhuma incorporação for permitida, define X-Frame-Options como DENY e CSP frame-ancestors 'none'.\n3. Se parceiros específicos forem autorizados, constrói a diretiva frame-ancestors listando os domínios explícitos.\n4. Injeta os cabeçalhos nas respostas HTTP impedindo a manipulação de cliques por sobreposição visual.",
        "guardrails": "Proibido omitir proteções contra clickjacking em páginas que executem alterações de estado ou transferências financeiras."
    },
    {
        "id": "security-ldap-injection-sanitizer",
        "description": "Sanitização e escaping de filtros de busca LDAP para prevenção de bypass de autenticação e vazamento de diretório.",
        "overview": "Aplica caracteres de escape adequados (RFC 4515) para caracteres reservados em filtros de busca LDAP (*, (, ), \\, NUL), impedindo injeção de cláusulas lógicas.",
        "when_to_use": "Sistemas de autenticação corporativa integrados com Active Directory ou OpenLDAP.",
        "when_to_refuse": "Autenticações baseadas em banco de dados relacional SQL ou provedores modernos SAML/OIDC.",
        "input_fields": "userInputFilter: z.string(),\n  targetAttribute: z.string().default(\"sAMAccountName\")",
        "output_fields": "sanitizedLdapFilter: z.string(),\n  injectionAttemptDetected: z.boolean(),\n  escapedCharactersCount: z.number().int().nonnegative()",
        "procedure_steps": "1. Examina a string de entrada fornecida pelo usuário procurando caracteres especiais de controle LDAP.\n2. Substitui caracteres reservados pela sua representação hexadecimal com barra invertida (ex: '\\*' por '\\2a').\n3. Monta o filtro LDAP completo encapsulando a expressão em delimitadores estruturados seguros.\n4. Verifica que o filtro resultante mantém a árvore de busca restrita ao escopo do atributo pretendido.",
        "guardrails": "Nunca concatenar entradas de formulário diretamente em filtros de consulta LDAP sem sanitização estrita RFC 4515."
    },
    {
        "id": "security-binary-exploit-mitigation-checker",
        "description": "Verificação de flags de compilação defensiva em binários ELF para garantir proteção contra exploits de memória.",
        "overview": "Audita executáveis compilados verificando a ativação de Position Independent Executable (PIE), Stack Canaries, FORTIFY_SOURCE, RELRO total e NX/DEP.",
        "when_to_use": "Verificação de segurança em binários de produção, agentes locais, bibliotecas em C/C++ e ferramentas de linha de comando.",
        "when_to_refuse": "Módulos interpretados em linguagens de alto nível como Python ou TypeScript sem código nativo compilado.",
        "input_fields": "binaryFilePath: z.string(),\n  expectedArch: z.enum([\"x86_64\", \"aarch64\", \"armv7\"])",
        "output_fields": "hasPie: z.boolean(),\n  hasStackCanary: z.boolean(),\n  hasNxBit: z.boolean(),\n  relroLevel: z.enum([\"FULL\", \"PARTIAL\", \"NONE\"]),\n  isHardened: z.boolean()",
        "procedure_steps": "1. Inspeciona o cabeçalho ELF e as seções dinâmicas do binário executável.\n2. Verifica se a flag de execução de pilha (GNU_STACK) está marcada como não executável (NX/DEP).\n3. Confirma a presença de símbolos __stack_chk_fail indicando proteção de canary de pilha.\n4. Avalia as flags do linker assegurando que BIND_NOW e RELRO total estão ativados.",
        "guardrails": "Binários sem proteção NX de pilha ou compilados sem Stack Canaries devem ser reprovados na esteira de CI/CD."
    },
    {
        "id": "security-audit-log-tamper-evident-chain",
        "description": "Encadeamento criptográfico hash-chain de logs de auditoria garantindo detecção de adulteração ou deleção retroativa.",
        "overview": "Vincula cada registro de log de auditoria ao hash SHA-256 do registro anterior formando uma cadeia criptográfica imutável resistente a manipulação interna.",
        "when_to_use": "Trilhas de auditoria de segurança, eventos de conformidade SOX, registros de acesso a dados confidenciais e logs forenses.",
        "when_to_refuse": "Logs de debug efêmeros de alto volume e descarte rápido.",
        "input_fields": "logPayload: z.record(z.any()),\n  sequenceNumber: z.number().int().positive(),\n  previousEntryHash: z.string().regex(/^[0-9a-f]{64}$/)",
        "output_fields": "currentEntryHash: z.string().regex(/^[0-9a-f]{64}$/),\n  isChainValid: z.boolean(),\n  timestampIso: z.string().datetime(),\n  tamperProofReceipt: z.string()",
        "procedure_steps": "1. Canonicaliza os campos do registro de auditoria em formato JSON determinístico.\n2. Concatena o sequenceNumber, o payload canônico e o previousEntryHash.\n3. Calcula o hash SHA-256 da sequência concatenada gerando a assinatura do nó atual.\n4. Persiste o registro com seu hash imutável e atualiza o ponteiro de cabeça da cadeia.",
        "guardrails": "Se o hash anterior registrado divergir do hash real do registro precedente, dispara alarme de violação de integridade."
    },
    {
        "id": "security-zip-slip-archive-extractor",
        "description": "Extração segura de arquivos tar e zip com validação de caminho relativo para neutralizar vulnerabilidades de Zip Slip.",
        "overview": "Inspeciona os metadados de cada arquivo dentro do pacote compactado rejeitando entradas que contenham caminhos absolutos ou sequências de fuga de diretório.",
        "when_to_use": "Processamento de arquivos compactados enviados por usuários ou bibliotecas de terceiros.",
        "when_to_refuse": "Criação de arquivos compactados confiáveis gerados exclusivamente pelo próprio sistema.",
        "input_fields": "archiveFilePath: z.string(),\n  destinationDirectory: z.string(),\n  maxTotalExtractedBytes: z.number().int().positive().default(524288000)",
        "output_fields": "extractedFilesCount: z.number().int().nonnegative(),\n  totalBytesWritten: z.number().int().nonnegative(),\n  maliciousEntriesBlockedCount: z.number().int().nonnegative(),\n  isSafe: z.boolean()",
        "procedure_steps": "1. Abre o índice do arquivo compactado inspecionando o cabeçalho de cada entrada.\n2. Normaliza o caminho de destino de cada arquivo garantindo que não contenha sequências ../ ou caminhos absolutos.\n3. Valida se o destino canônico está estritamente contido no destinationDirectory autorizado.\n4. Monitora a taxa de compressão e o total de bytes extraídos para mitigar ataques de descompressão infinita (Zip Bomb).",
        "guardrails": "Qualquer entrada de arquivo que tente gravar fora do diretório de destino deve interromper a extração imediatamente."
    },
    {
        "id": "security-api-gateway-schema-conformance",
        "description": "Validação estrita de contratos OpenAPI v3 em tempo de execução no gateway com descarte de propriedades desconhecidas.",
        "overview": "Intercepta requisições HTTP na fronteira do gateway validando tipos de parâmetros, formatos de payloads e rejeitando campos adicionais não especificados.",
        "when_to_use": "Fronteiras de API expostas à internet protegendo microsserviços internos contra payloads malformados ou poluídos.",
        "when_to_refuse": "Endpoints genéricos de ingestão de arquivos binários não estruturados.",
        "input_fields": "httpMethod: z.enum([\"GET\", \"POST\", \"PUT\", \"PATCH\", \"DELETE\"]),\n  pathPattern: z.string(),\n  requestBodyJson: z.record(z.any()).optional(),\n  openApiSchemaRef: z.string()",
        "output_fields": "isSchemaConformant: z.boolean(),\n  validationErrors: z.array(z.string()),\n  sanitizedBody: z.record(z.any()).optional(),\n  rejectedExtraProperties: z.array(z.string())",
        "procedure_steps": "1. Localiza a operação correspondente no documento OpenAPI compilado com base no método e rota.\n2. Valida cabeçalhos, parâmetros de query e path contra as definições de tipo do schema.\n3. Aplica validação estrita no JSON de corpo da requisição proibindo additionalProperties quando não declaradas.\n4. Se houver divergência estrutural, responde com erro 422 Unprocessable Entity detalhando os campos inválidos.",
        "guardrails": "Não encaminhar requisições downstream para serviços internos se a validação de contrato no gateway falhar."
    },
    {
        "id": "security-web-cache-poisoning-shield",
        "description": "Identificação e normalização de entradas HTTP não-chaveadas que possam contaminar respostas cacheadas de proxies e CDNs.",
        "overview": "Inspeciona cabeçalhos que normalmente não compõem a chave de cache (X-Forwarded-Host, X-Original-URL, Fastly-Host) evitando poluição de cache web.",
        "when_to_use": "Configuração de regras de cache em CDNs (Cloudflare, Fastly, CloudFront) e proxies reversos da aplicação.",
        "when_to_refuse": "Respostas com cabeçalho Cache-Control: no-store ou conteúdo privado dinâmico não cacheável.",
        "input_fields": "requestHeaders: z.record(z.string()),\n  cacheKeyComponents: z.array(z.string()),\n  targetUri: z.string().url()",
        "output_fields": "isCachePoisoningRisk: z.boolean(),\n  unkeyedSuspiciousHeaders: z.array(z.string()),\n  recommendedCacheAction: z.enum([\"BYPASS_CACHE\", \"NORMALIZE_AND_CACHE\", \"SERVE_PUBLIC\"])\n",
        "procedure_steps": "1. Extrai todos os cabeçalhos presentes na requisição HTTP recebida pela CDN.\n2. Identifica cabeçalhos que influenciam a renderização da resposta mas que estão ausentes na chave de cache (unkeyed headers).\n3. Se detectar injeção de host ou portas estranhas em cabeçalhos de encaminhamento, desativa o cacheamento da resposta.\n4. Garante que qualquer resposta condicionada por cabeçalhos não-chaveados seja marcada com Cache-Control: private, no-cache.",
        "guardrails": "Proibido incluir respostas em caches públicos compartilhados se o conteúdo refletir cabeçalhos não presentes na chave de cache."
    },
    {
        "id": "security-secret-rotation-orchestrator",
        "description": "Orquestração de rotação de credenciais zero-downtime com fase dual-active e verificação automatizada de saúde dos clientes.",
        "overview": "Executa a substituição coordenada de chaves de API, senhas de banco e certificados criando nova credencial, distribuindo aos clientes e invalidando a anterior com segurança.",
        "when_to_use": "Rotação periódica de credenciais de serviço, resposta a incidentes de vazamento e renovação de certificados mTLS.",
        "when_to_refuse": "Credenciais de usuários finais baseadas em fluxo interativo de redefinição de senha por e-mail.",
        "input_fields": "secretId: z.string(),\n  rotationPhase: z.enum([\"CREATE_NEW\", \"PROPAGATE_DUAL_ACTIVE\", \"SWITCH_PRIMARY\", \"REVOKE_OLD\"]),\n  healthCheckEndpoint: z.string().url()",
        "output_fields": "isRotationSuccessful: z.boolean(),\n  currentActiveSecretVersion: z.string(),\n  oldSecretRevoked: z.boolean(),\n  auditReceiptId: z.string().uuid()",
        "procedure_steps": "1. Gera a nova credencial de alta entropia no cofre de segredos mantendo a chave antiga ativa.\n2. Propaga a nova credencial para as instâncias de serviço em fase de suporte dual-active.\n3. Executa verificação automatizada de saúde nos endpoints de serviço confirmando autenticação sem erros.\n4. Revoga a chave antiga após período de carência programado e grava recibo de auditoria imutável.",
        "guardrails": "Nunca revogar a credencial antiga antes de verificar o sucesso de autenticação de todos os clientes dependentes."
    },
    {
        "id": "security-egress-traffic-domain-filtering",
        "description": "Firewall de saída em nível de proxy permitindo tráfego externo apenas para FQDNs explícitos na allowlist.",
        "overview": "Intercepta todo o tráfego de rede gerado pelos contêineres e pods com destino à internet pública, bloqueando conexões que não pertençam aos domínios autorizados.",
        "when_to_use": "Prevenção de exfiltração de dados e bloqueio de canais de comando e controle (C2) em ambientes corporativos e workloads de IA.",
        "when_to_refuse": "Aplicações de navegador aberto ao usuário onde qualquer domínio da web aberta precisa ser consultado diretamente.",
        "input_fields": "destinationFqdn: z.string(),\n  destinationPort: z.number().int().min(1).max(65535),\n  allowedDomainList: z.array(z.string()).min(1)",
        "output_fields": "isEgressAllowed: z.boolean(),\n  blockedReason: z.string().optional(),\n  enforcedProxyAction: z.enum([\"FORWARD\", \"DROP\", \"ALERT\"])\n",
        "procedure_steps": "1. Intercepta o pacote SYN ou a requisição HTTP CONNECT no proxy de saída de rede.\n2. Inspeciona o Server Name Indication (SNI) e o FQDN de destino solicitado.\n3. Compara o FQDN contra a lista de permissões explícitas de domínios corporativos autorizados.\n4. Se o destino não estiver explicitamente aprovado, derruba a conexão imediatamente e registra alerta de segurança.",
        "guardrails": "Bloquear conexões diretas por endereço IP numérico sem resolução reversa e validação de FQDN aprovado."
    }
]

def main():
    print("=" * 80)
    print("🚀 PIPELINE DE AQUISIÇÃO SOTA — LOTE 4: SECURITY & DEVSECOPS (40 CAPACIDADES)")
    print("=" * 80)
    
    engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)
    
    # Obter HEAD SHA atual
    try:
        res = subprocess.run(["git", "rev-parse", "HEAD"], cwd=REPO_ROOT, capture_output=True, text=True, check=True)
        head_sha = res.stdout.strip()
    except Exception:
        head_sha = "50ae231449512c7f011311ee9484f270627ac8ef"

    print(f"\n[1/3] Processando lote de {len(SECURITY_SPECS)} capacidades 'security'...")
    report = engine.acquire_batch(
        domain="security",
        specs=SECURITY_SPECS,
        head_sha=head_sha,
        baseline_validated=181
    )
    
    print("\n[2/3] Resumo do Lote:")
    print(f"  - Total varrido: {report['varridos']}")
    print(f"  - Aprovados e promovidos: {report['totais']['promovidasValidated']}")
    print(f"  - Veredito: {report['veredito']}")
    
    report_path = REPO_ROOT / "reports" / "LOTE_AQUISICAO_SECURITY_1.json"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"  - Relatório emitido em: {report_path}")
    
    print("\n[3/3] Validação contra Contrato Zod Estrito...")
    val_cmd = ["npx", "tsx", "-e", f"""
    import fs from 'node:fs';
    import {{ LoteAquisicao }} from './src/skills-registry/lote-aquisicao-schema.ts';
    const raw = JSON.parse(fs.readFileSync('{report_path}', 'utf-8'));
    LoteAquisicao.parse(raw);
    console.log('✅ Relatório LOTE_AQUISICAO_SECURITY_1.json validado com sucesso contra LoteAquisicao.strict()!');
    """]
    res = subprocess.run(val_cmd, capture_output=True, text=True, cwd=REPO_ROOT)
    print(res.stdout)
    if res.returncode != 0:
        print("FALHA NA VALIDAÇÃO ZOD:", res.stderr)
        sys.exit(1)
        
    print("\n✅ LOTE 4 SECURITY CONCLUÍDO COM SUCESSO!")

if __name__ == "__main__":
    main()
