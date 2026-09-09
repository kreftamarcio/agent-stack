import masterHandler from './master-webhook.js';

/**
 * Endpoint canônico de Webhook (/api/webhook).
 * Roteia diretamente para o Master Webhook Orchestrator (Automação Mãe).
 */
export default async function handler(req, res) {
  return masterHandler(req, res);
}
