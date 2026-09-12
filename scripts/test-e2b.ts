import { Sandbox } from "e2b";

async function main() {
  console.log("⚡ Conectando à nuvem E2B com a chave do .env...");
  const start = Date.now();
  const sandbox = await Sandbox.create("base");
  console.log(`✅ MicroVM instanciada com sucesso! ID: ${sandbox.sandboxId}`);

  const result = await sandbox.commands.run('echo "Hello from E2B"');
  console.log(`📟 Saída (stdout): ${result.stdout.trim()}`);
  console.log(`⏱️ Latência total: ${Date.now() - start}ms`);

  await sandbox.kill();
  console.log("🔒 MicroVM encerrada com segurança.");
}

main().catch((err) => {
  console.error("❌ Falha na autenticação E2B:", err);
  process.exit(1);
});
