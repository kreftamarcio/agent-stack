import { enforceHobbyShield } from '../src/hobby-shield.js';

export default function handler(req, res) {
  if (!enforceHobbyShield(req, res)) return;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') return res.status(200).end();

  return res.status(200).json({
    ok: true,
    models: [
      { id: "deepseek/deepseek-chat", label: "DeepSeek V3 Chat (Recomendado)", provider: "openrouter", context_tokens: 64000 },
      { id: "meta-llama/llama-3.3-70b-instruct", label: "Llama 3.3 70B Instruct", provider: "openrouter", context_tokens: 128000 },
      { id: "qwen/qwen-2.5-72b-instruct", label: "Qwen 2.5 72B Instruct", provider: "openrouter", context_tokens: 32000 },
      { id: "mistralai/mistral-nemo", label: "Mistral Nemo 12B", provider: "openrouter", context_tokens: 128000 }
    ],
    default_model: "deepseek/deepseek-chat",
    active_routing: "vpn-wireguard-killswitch-enabled",
    hybrid_engine: "pgvector-bge-m3 + apache-age-graph"
  });
}
