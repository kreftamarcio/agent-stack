import { enforceHobbyShield } from '../src/hobby-shield.js';

export default function handler(req, res) {
  if (!enforceHobbyShield(req, res)) return;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const sourcePath = req.query.source_path || (req.body && req.body.source_path) || "UPLOADS/documento.txt";
  const fakeHash = Math.random().toString(16).substring(2, 10) + "a8b7c6d5e4f3";
  const docId = `${fakeHash}:${sourcePath}`;

  return res.status(200).json({
    ok: true,
    document_id: docId,
    source_path: sourcePath,
    status: "concluido",
    message: "Documento indexado com sucesso no grafo híbrido (pgvector + Apache AGE).",
    timestamp: new Date().toISOString()
  });
}
