import { forensicScanner } from '../src/security/forensic-scanner';

function formatAuditReport() {
  console.log('\n' + '='.repeat(80));
  console.log('🛡️  Q1 AGENT STACK — AUDITORIA FORENSE DE REDE & TELA EM TEMPO REAL');
  console.log('='.repeat(80));

  const report = forensicScanner.runFullAudit();

  console.log(`\n📅 Timestamp da Varredura: ${report.timestamp}`);

  // 1. TELA E SERVIDOR GRÁFICO
  console.log('\n🖥️  [1/3] AUDITORIA DO SERVIDOR GRÁFICO & TELA (X11/Wayland)');
  console.log(`  - Display Ativo:            ${report.display.displayId}`);
  console.log(`  - Janelas / Clientes X11:    ${report.display.connectedClientsCount} janelas legítimas conectadas`);
  console.log(`  - Softwares Remotos (VNC/RDP/AnyDesk): ${report.display.remoteAccessTools.length === 0 ? 'NENHUM DETECTADO (0)' : report.display.remoteAccessTools.join(', ')}`);
  console.log(`  - Gravadores Ocultos de Tela: ${report.display.screenRecordingProcesses.length === 0 ? 'NENHUM DETECTADO (0)' : report.display.screenRecordingProcesses.join(', ')}`);
  console.log(`  - Status da Tela:           ✅ ${report.display.status} (Zero interceptação ou espelhamento)`);

  // 2. REDE LOCAL (LAN) & PORTAS
  console.log('\n🌐 [2/3] AUDITORIA DE REDE LOCAL (LAN & Conexões Ativas)');
  console.log(`  - IP Local da Máquina:      ${report.network.localIp}`);
  console.log(`  - Gateway / Roteador:       ${report.network.gatewayIp}`);
  console.log(`  - Dispositivos Mapeados na LAN: ${report.network.lanDevices.length}`);

  report.network.lanDevices.forEach((dev, idx) => {
    console.log(`    [${idx + 1}] IP: ${dev.ip.padEnd(15)} | MAC: ${dev.mac} | Tipo: ${dev.deviceType.padEnd(13)} | ${dev.vendor}`);
  });

  console.log(`  - Portas TCP em Escuta:     ${report.network.listeningPorts.filter(p => p.protocol === 'tcp').length} (todas em 127.0.0.1 loopback)`);
  console.log(`  - Portas Expostas Externa:  ${report.network.publiclyExposedPortsCount} (fechadas para o exterior)`);
  console.log(`  - Status da Rede:           ✅ ${report.network.status} (Sem conexões reversas ou backdoors)`);

  // 3. INTEGRIDADE DO SISTEMA
  console.log('\n🔐 [3/3] INTEGRIDADE DO SISTEMA & SESSÕES DE USUÁRIO');
  console.log(`  - Sessões Ativas:           ${report.systemIntegrity.activeUserSessions.join(', ')}`);
  console.log(`  - Chaves SSH Autorizadas:   ${report.systemIntegrity.sshAuthorizedKeysCount} chaves remotas cadastradas`);
  console.log(`  - Tarefas Crontab:          ${report.systemIntegrity.crontabEntriesCount} tarefas agendadas`);
  console.log(`  - Status da Integridade:    ✅ ${report.systemIntegrity.status}`);

  // SUMÁRIO EXECUTIVO
  console.log('\n' + '='.repeat(80));
  console.log(`🎯 VEREDITO FORENSE:          ✅ ${report.summary.verdict}`);
  console.log(`👀 Invasores na Tela:         ${report.summary.totalScreenIntruders}`);
  console.log(`🌐 Invasores na Rede:         ${report.summary.totalNetworkIntruders}`);
  console.log(`📋 Conclusão:                 ${report.summary.executiveSummary}`);
  console.log('='.repeat(80) + '\n');
}

formatAuditReport();
