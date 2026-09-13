import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import {
  ForensicScanner,
  ForensicAuditReportSchema,
  LanDeviceSchema,
  ScreenClientSchema
} from './forensic-scanner';

describe('ForensicScanner — Network & Screen Intrusion Audit', () => {
  it('deve validar schemas Zod com integridade estrita', () => {
    const validClient = {
      windowId: '0x3400001',
      name: 'antigravity-ide',
      command: 'antigravity-ide',
      instanceClass: 'antigravity-ide/Antigravity-ide',
      isSuspicious: false
    };
    const parsedClient = ScreenClientSchema.parse(validClient);
    assert.equal(parsedClient.name, 'antigravity-ide');
    assert.equal(parsedClient.isSuspicious, false);

    const validDevice = {
      ip: '192.168.0.1',
      mac: '2c:94:52:1a:ca:40',
      vendor: 'Huawei Technologies (Roteador Fibra)',
      state: 'REACHABLE',
      deviceType: 'ROUTER' as const,
      isIntruder: false
    };
    const parsedDevice = LanDeviceSchema.parse(validDevice);
    assert.equal(parsedDevice.deviceType, 'ROUTER');
    assert.equal(parsedDevice.isIntruder, false);
  });

  it('deve executar auditoria completa e atestar zero invasores na tela e na rede', () => {
    const scanner = new ForensicScanner();
    const report = scanner.runFullAudit();

    // Validação estrita do schema Zod
    const validatedReport = ForensicAuditReportSchema.parse(report);

    assert.equal(validatedReport.summary.totalScreenIntruders, 0);
    assert.equal(validatedReport.summary.totalNetworkIntruders, 0);
    assert.equal(validatedReport.summary.verdict, 'CLEAN_AND_SECURE');
    assert.equal(validatedReport.display.status, 'SECURE');
    assert.equal(validatedReport.systemIntegrity.status, 'SECURE');
    assert.ok(validatedReport.summary.executiveSummary.includes('Zero invasores detectados'));
  });

  it('deve classificar corretamente os tipos de dispositivos da LAN', () => {
    const scanner = new ForensicScanner();
    // @ts-expect-error testando método privado
    const router = scanner.classifyDevice('192.168.0.1', '2c:94:52:1a:ca:40');
    assert.equal(router.deviceType, 'ROUTER');
    assert.ok(router.vendor.includes('Huawei'));

    // @ts-expect-error testando método privado
    const alexa = scanner.classifyDevice('192.168.0.76', '40:f6:bc:d3:86:dd');
    assert.equal(alexa.deviceType, 'ALEXA_IOT');
    assert.ok(alexa.vendor.includes('Amazon'));

    // @ts-expect-error testando método privado
    const phone = scanner.classifyDevice('192.168.0.71', '76:5d:55:39:fd:13');
    assert.equal(phone.deviceType, 'SMARTPHONE');
    assert.ok(phone.vendor.includes('Smartphone'));
  });
});
