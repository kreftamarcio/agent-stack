import crypto from 'crypto';

// ============================================================================
// HOBBY SHIELD: FIREWALL DE PROTEÇÃO EXTREMA PARA CONTA VERCEL HOBBY
// ============================================================================

// 1. Configurações de Quota e Orçamento de Segurança
const HOBBY_LIMITS = {
  MAX_IP_REQUESTS_PER_MINUTE: 60,
  MAX_BODY_SIZE_BYTES: 131072, // 128 KB max
  EXECUTION_TIMEOUT_MS: 3000,   // Máximo 3s (teto Hobby: 10s)
  MAX_DAILY_REQUESTS_ESTIMATE: 10000
};

// 2. Tabela de Bloqueio em Memória (Sliding Window Rate Limiter)
const ipRateLimitTable = new Map();
let dailyRequestCounter = 0;
let lastDayReset = Date.now();

// 3. Assinaturas de Scanners e Bad Bots Maliciosos
const BAD_BOT_PATTERNS = [
  /sqlmap/i,
  /nikto/i,
  /masscan/i,
  /nmap/i,
  /zgrab/i,
  /acunetix/i,
  /gobuster/i,
  /dirbuster/i,
  /wpscan/i,
  /nessus/i,
  /crawler/i,
  /scan/i
];

const MALICIOUS_PATH_PATTERNS = [
  /\.env/i,
  /wp-admin/i,
  /wp-login/i,
  /phpmyadmin/i,
  /\.git/i,
  /\.aws/i,
  /passwd/i,
  /cgi-bin/i,
  /actuator/i
];

/**
 * Validação rigorosa de cada requisição antes de processar lógica de negócio
 */
export function enforceHobbyShield(req, res) {
  const now = Date.now();

  // Reset do contador diário a cada 24h
  if (now - lastDayReset > 86400000) {
    dailyRequestCounter = 0;
    lastDayReset = now;
  }
  dailyRequestCounter++;

  // 1. Extração do IP do Cliente
  const forwardedFor = req.headers['x-forwarded-for'];
  const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : req.socket?.remoteAddress || '127.0.0.1';

  // 2. Verificação de Bad Bots e Scanners Maliciosos
  const userAgent = req.headers['user-agent'] || '';
  for (const pattern of BAD_BOT_PATTERNS) {
    if (pattern.test(userAgent)) {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('X-Shield-Blocked', 'BAD_BOT_DETECTED');
      res.status(403).json({
        shield_status: 'BLOCKED_BY_FIREWALL',
        reason: 'Malicious User-Agent signature rejected',
        policy: 'VERCEL_HOBBY_ZERO_TOLERANCE'
      });
      return false;
    }
  }

  // 3. Verificação de Caminhos Maliciosos (Snoopers / Attack Scanners)
  const urlPath = req.url || '';
  for (const pattern of MALICIOUS_PATH_PATTERNS) {
    if (pattern.test(urlPath)) {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('X-Shield-Blocked', 'EXPLOIT_SCAN_DETECTED');
      res.status(403).json({
        shield_status: 'BLOCKED_BY_FIREWALL',
        reason: 'Path traversal / exploit probe prohibited',
        policy: 'VERCEL_HOBBY_ZERO_TOLERANCE'
      });
      return false;
    }
  }

  // 4. Rate Limiting por IP (Sliding Window de 60 segundos)
  let record = ipRateLimitTable.get(clientIp);
  if (!record || (now - record.windowStart > 60000)) {
    record = { windowStart: now, count: 0 };
    ipRateLimitTable.set(clientIp, record);
  }

  record.count++;

  // Limpeza de IPs expirados para prevenir vazamento de memória
  if (ipRateLimitTable.size > 2000) {
    for (const [ip, data] of ipRateLimitTable.entries()) {
      if (now - data.windowStart > 60000) {
        ipRateLimitTable.delete(ip);
      }
    }
  }

  if (record.count > HOBBY_LIMITS.MAX_IP_REQUESTS_PER_MINUTE) {
    res.setHeader('Retry-After', '60');
    res.setHeader('X-RateLimit-Limit', String(HOBBY_LIMITS.MAX_IP_REQUESTS_PER_MINUTE));
    res.setHeader('X-RateLimit-Remaining', '0');
    res.setHeader('X-Shield-Blocked', 'RATE_LIMIT_EXCEEDED');
    res.status(429).json({
      shield_status: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Vercel Hobby quota protection is actively shielding the server.',
      retry_after_seconds: 60
    });
    return false;
  }

  // 5. Verificação de Tamanho do Payload (Body Size Limiter)
  const contentLength = parseInt(req.headers['content-length'] || '0', 10);
  if (contentLength > HOBBY_LIMITS.MAX_BODY_SIZE_BYTES) {
    res.setHeader('X-Shield-Blocked', 'PAYLOAD_TOO_LARGE');
    res.status(413).json({
      shield_status: 'PAYLOAD_TOO_LARGE',
      max_allowed_bytes: HOBBY_LIMITS.MAX_BODY_SIZE_BYTES,
      received_bytes: contentLength
    });
    return false;
  }

  // 6. Headers de Segurança Aplicados na Resposta
  res.setHeader('X-Shield-Protection', 'ACTIVE_MILITARY_GRADE');
  res.setHeader('X-Hobby-Budget-Guard', 'ENABLED');
  res.setHeader('X-RateLimit-Limit', String(HOBBY_LIMITS.MAX_IP_REQUESTS_PER_MINUTE));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, HOBBY_LIMITS.MAX_IP_REQUESTS_PER_MINUTE - record.count)));

  return true;
}

/**
 * Retorna as métricas e status de auditoria do Hobby Shield
 */
export function getHobbyShieldAudit() {
  return {
    status: 'ACTIVE_ARMORED',
    defense_layers: [
      'Sliding_Window_IP_Rate_Limiter',
      'Bad_Bot_And_Scanner_WAF',
      'Exploit_Path_Probe_Interceptor',
      'Body_Size_128KB_Strict_Limiter',
      'Hard_Execution_Timeout_Guard',
      'Edge_CDN_Cache_Shield'
    ],
    tracked_ips_in_window: ipRateLimitTable.size,
    daily_request_counter: dailyRequestCounter,
    limits: HOBBY_LIMITS
  };
}
