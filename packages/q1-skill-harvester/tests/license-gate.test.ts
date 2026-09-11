import { describe, expect, it } from 'vitest';
import { evaluateLicense } from '../src/license-gate.js';

describe('License Gate (SPDX Evaluation)', () => {
  it('permite (allow) licenças abertas permissivas como MIT e Apache-2.0', () => {
    expect(evaluateLicense('MIT').verdict).toBe('allow');
    expect(evaluateLicense('Apache-2.0').verdict).toBe('allow');
    expect(evaluateLicense('BSD-3-Clause').verdict).toBe('allow');
    expect(evaluateLicense('CC0-1.0').verdict).toBe('allow');
  });

  it('encaminha para revisão (review) copyleft e licenças desconhecidas/ausentes', () => {
    expect(evaluateLicense('GPL-3.0-only').verdict).toBe('review');
    expect(evaluateLicense('AGPL-3.0-only').verdict).toBe('review');
    expect(evaluateLicense(null).verdict).toBe('review');
    expect(evaluateLicense('NONE').verdict).toBe('review');
  });

  it('bloqueia (block) licenças restritivas não-comerciais ou com vedação de derivados', () => {
    expect(evaluateLicense('CC-BY-NC-4.0').verdict).toBe('block');
    expect(evaluateLicense('CC-BY-ND-4.0').verdict).toBe('block');
    expect(evaluateLicense('BSL-1.1').verdict).toBe('block');
  });

  it('bloqueia caso o corpo da licença contenha cláusula non-commercial explícita', () => {
    const res = evaluateLicense('CUSTOM', 'This software is for Non-Commercial use only.');
    expect(res.verdict).toBe('block');
  });
});
