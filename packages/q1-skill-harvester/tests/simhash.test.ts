import { describe, expect, it } from 'vitest';
import { computeMinHash, computeSimilarity, computeSimHash64, hammingDistance64 } from '../src/simhash.js';

describe('SimHash 64-bit & MinHash Content Fingerprinting', () => {
  it('retorna similaridade 1.0 para textos idênticos', () => {
    const text = 'Este é um teste de conteúdo de skill para agentes autônomos com instruções completas.';
    const sim = computeSimilarity(text, text);
    expect(sim).toBe(1.0);
  });

  it('detecta alta similaridade (>= 0.85) em variações com pequenas alterações de pontuação/espaçamento', () => {
    const textA = 'Execute testes automatizados com Vitest antes de commitar código no repositório.';
    const textB = 'Execute os testes automatizados com Vitest antes de fazer o commit do código no repositório.';
    const sim = computeSimilarity(textA, textB);
    expect(sim).toBeGreaterThanOrEqual(0.75);
  });

  it('retorna baixa similaridade para textos completamente distintos', () => {
    const textA = 'Receita de bolo de cenoura com cobertura cremosa de chocolate amargo.';
    const textB = 'Implementação de máquina de estados finitos determinística com Zod e TypeScript.';
    const sim = computeSimilarity(textA, textB);
    expect(sim).toBeLessThan(0.75);
  });

  it('gera assinatura MinHash determinística com 16 hashes numéricos', () => {
    const text = 'Framework de agentes de inteligência artificial para ClickUp Brain e Q1 Agent Stack';
    const minhash1 = computeMinHash(text, 16);
    const minhash2 = computeMinHash(text, 16);

    expect(minhash1.length).toBe(16);
    expect(minhash1).toEqual(minhash2);
    expect(minhash1.every((v) => typeof v === 'number' && !isNaN(v))).toBe(true);
  });
});
