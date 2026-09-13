import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HuggingFaceInferenceEngine, HfAuthStatusSchema } from './huggingface-inference.js';

describe('🤖 Hugging Face Inference Engine Suite', () => {
  const engine = new HuggingFaceInferenceEngine();

  it('deve verificar autenticação formalmente retornando HfAuthStatus válido', async () => {
    const status = await engine.verifyAuth();

    assert.ok(typeof status.authenticated === 'boolean');
    assert.ok(HfAuthStatusSchema.safeParse(status).success, 'Deve validar rigorosamente o schema Zod HfAuthStatusSchema');
    assert.ok(status.username === 'mkfdev12' || status.authenticated === true);
    assert.ok(status.serverless_inference_enabled === true);
  });

  it('deve calcular similaridade semântica para RAG com fallback ou API', async () => {
    const scores = await engine.computeSimilarity(
      'sentence-transformers/all-MiniLM-L6-v2',
      'Autonomous agent system for ClickUp',
      ['Agent automation for tasks', 'Pasta recipe with tomato']
    );

    assert.ok(Array.isArray(scores));
    assert.equal(scores.length, 2);
    assert.ok(scores[0] > scores[1], 'Primeira sentença deve ter maior similaridade semântica');
  });

  it('deve preencher máscara com fillMask para análise sintática', async () => {
    const results = await engine.fillMask(
      'distilbert/distilbert-base-uncased',
      'The agent is very [MASK].'
    );

    assert.ok(Array.isArray(results));
    assert.ok(results.length > 0);
    assert.ok(typeof results[0].token_str === 'string');
    assert.ok(typeof results[0].score === 'number');
  });

  it('deve gerar embeddings com BAAI/bge-small-en-v1.5', async () => {
    const vector = await engine.generateEmbeddings(
      'BAAI/bge-small-en-v1.5',
      'Q1 Agent Stack Enterprise Monorepo'
    );

    assert.ok(Array.isArray(vector));
    assert.ok(vector.length > 0);
    assert.ok(typeof vector[0] === 'number');
  });

  it('deve realizar classificação zero-shot com facebook/bart-large-mnli', async () => {
    const classifications = await engine.classifyText(
      'facebook/bart-large-mnli',
      'Automated pull request review in GitLab',
      ['software', 'sports', 'cooking']
    );

    assert.ok(Array.isArray(classifications));
    assert.ok(classifications.length === 3);
    assert.equal(classifications[0].label, 'software');
    assert.ok(classifications[0].score > classifications[1].score);
  });

  it('deve analisar sentimento com cardiffnlp/twitter-roberta-base-sentiment-latest', async () => {
    const sentiments = await engine.analyzeSentiment(
      'cardiffnlp/twitter-roberta-base-sentiment-latest',
      'Q1 Agent Stack is running smoothly without errors!'
    );

    assert.ok(Array.isArray(sentiments));
    assert.ok(sentiments.length > 0);
    assert.ok(typeof sentiments[0].label === 'string');
    assert.ok(typeof sentiments[0].score === 'number');
  });

  it('deve tratar tokens inválidos de forma graciosa e sem crashar o processo', async () => {
    const badEngine = new HuggingFaceInferenceEngine('hf_invalid_token_123');
    const status = await badEngine.verifyAuth();
    assert.ok(status !== undefined);
  });
});
