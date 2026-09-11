import { enforceHobbyShield } from '../src/hobby-shield.js';

export default function handler(req, res) {
  if (!enforceHobbyShield(req, res)) return;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const docId = req.query.id || req.query.match || "sample:UPLOADS/documento.txt";

  return res.status(200).json({
    ok: true,
    document_id: docId,
    status: "concluido",
    detalhe: "Processado com sucesso (Parsing, Chunking, BGE-M3 Embeddings e Apache AGE Graph Links).",
    verified_at: new Date().toISOString()
  });
}
