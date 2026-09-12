import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ComplianceGate } from '../src/compliance.js';

describe('ComplianceGate (Legal Gate & ToS Invariants)', () => {
  const testDir = path.resolve(process.cwd(), 'tests/tmp-compliance');

  beforeEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
    fs.mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('permite acesso a APIs oficiais homologadas', () => {
    const gate = new ComplianceGate();
    const res = gate.evaluateHost('api.github.com');
    expect(res.verdict).toBe('ALLOWED');
    expect(res.tosApiPreference).toBe('api_available_preferred');
  });

  it('bloqueia hosts que proíbem scraping por política ou robots.txt', () => {
    const gate = new ComplianceGate();
    const res = gate.evaluateHost('medium.com');
    expect(res.verdict).toBe('SKIPPED_BY_POLICY');
    expect(res.robotsStatus).toBe('disallowed');
  });

  it('exporta compliance.csv formatado corretamente', () => {
    const gate = new ComplianceGate();
    gate.evaluateHost('github.com');
    gate.evaluateHost('medium.com');

    const csvPath = gate.exportCsv(testDir);
    expect(fs.existsSync(csvPath)).toBe(true);

    const content = fs.readFileSync(csvPath, 'utf8');
    expect(content).toContain('github.com');
    expect(content).toContain('SKIPPED_BY_POLICY');
  });
});
