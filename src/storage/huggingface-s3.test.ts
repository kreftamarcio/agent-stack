import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HuggingFaceS3Client, HfS3ConfigSchema } from './huggingface-s3.js';

describe('🤗 Hugging Face S3 Client & Storage Layer', () => {
  const validConfig = {
    accessKeyId: 'HFAKsMQSipnY5cD9q5oPnf0Dty11eHJ',
    secretAccessKey: 'acd9dc8fc0f0b92a253435cbd6861960b6f421841ed4006e81f5ffb95c41bd14',
    endpoint: 'https://s3.hf.co/mkfdev12',
    region: 'us-east-1',
  };

  it('deve validar e aprovar configurações válidas com HfS3ConfigSchema', () => {
    const parsed = HfS3ConfigSchema.parse(validConfig);
    assert.equal(parsed.accessKeyId, validConfig.accessKeyId);
    assert.equal(parsed.endpoint, 'https://s3.hf.co/mkfdev12');
    assert.equal(parsed.region, 'us-east-1');
  });

  it('deve rejeitar endpoints inválidos ou chaves vazias', () => {
    assert.throws(() => {
      HfS3ConfigSchema.parse({
        ...validConfig,
        endpoint: 'invalid-url',
      });
    });

    assert.throws(() => {
      HfS3ConfigSchema.parse({
        ...validConfig,
        accessKeyId: '',
      });
    });
  });

  it('deve gerar cabeçalho Authorization AWS4-HMAC-SHA256 determinístico', () => {
    const client = new HuggingFaceS3Client(validConfig);
    const fixedDate = new Date('2026-09-13T07:00:00.000Z');

    const signed = client.signRequest({
      method: 'GET',
      path: '/q1-storage/test.json',
      date: fixedDate,
    });

    assert.ok(signed.headers['Authorization']);
    assert.ok(signed.headers['Authorization'].startsWith('AWS4-HMAC-SHA256 Credential=HFAKsMQSipnY5cD9q5oPnf0Dty11eHJ/20260913/us-east-1/s3/aws4_request'));
    assert.ok(signed.headers['x-amz-date'].startsWith('20260913'));
    assert.ok(signed.headers['x-amz-content-sha256']);
  });

  it('deve normalizar paths com barras duplas ou sem barras na raiz', () => {
    const client = new HuggingFaceS3Client(validConfig);
    const signed1 = client.signRequest({ method: 'GET', path: 'item.json' });
    const signed2 = client.signRequest({ method: 'GET', path: '/item.json' });

    assert.equal(signed1.url.pathname, signed2.url.pathname);
  });
});
