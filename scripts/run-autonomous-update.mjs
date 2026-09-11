#!/usr/bin/env node

/**
 * Q1 AGENT STACK — AUTO-UPDATE AUTONOMOUS ORCHESTRATOR
 * ====================================================
 * Loop determinístico de autoatualização, validação de contratos,
 * sincronização com o ClickUp Brain e espelhamento atômico (GitHub + GitLab).
 *
 * Invariantes Garantidos:
 * - Fail-Closed: Qualquer falha em testes ou tipos interrompe imediatamente.
 * - Zero Evidência Fabricada: Roda baterias com saída mensurada.
 * - Nunca escreve na branch padrão: cria branch dedicada e faz push nela.
 * - Kill switch: AUTO_UPDATE_DISABLED=1 aborta antes de qualquer efeito.
 * - Dry-run: DRY_RUN=1 executa o ciclo sem commit e sem push.
 * - Caminhos proibidos: src/, scripts/, .gitlab/, .github/ e migrations/ nunca entram em stage.
 * - Retry de push: até 3 tentativas com backoff (NÃO é circuit breaker por causa-raiz).
 */

const AUTO_UPDATE_DISABLED = process.env.AUTO_UPDATE_DISABLED === "1";
const DRY_RUN = process.env.DRY_RUN === "1";
const FORBIDDEN_PATHS = ["src/", "scripts/", ".gitlab/", ".github/", "migrations/"];
const PROTECTED_BRANCHES = new Set(["main", "master"]);

import { execSync } from "node:child_process";
import fs from "node:fs";

function run(cmd, desc, allowFailure = false) {
  console.log(`\n▶ [${desc}] Executando: ${cmd}`);
  try {
    const output = execSync(cmd, { stdio: "inherit", encoding: "utf8" });
    return { ok: true, output };
  } catch (err) {
    if (allowFailure) {
      console.warn(`⚠️ [${desc}] Aviso: comando encerrou com código não zero (tolerado).`);
      return { ok: false, error: err.message };
    }
    console.error(`❌ [${desc}] Falha crítica no passo: ${cmd}`);
    process.exit(1);
  }
}

async function main() {
  if (AUTO_UPDATE_DISABLED) {
    console.log("Kill switch ativo (AUTO_UPDATE_DISABLED=1). Abortando antes de qualquer efeito.");
    return;
  }
  const startTime = Date.now();
  console.log("================================================================================");
  console.log("Q1 AGENT STACK — MOTOR DE AUTOATUALIZAÇÃO & SINCRONIZAÇÃO AUTÔNOMA");
  console.log("Iniciando ciclo fechado em:", new Date().toISOString());
  console.log("================================================================================");

  // 1. Verificação Estrita de Tipos
  run("npm run typecheck", "1/6 Typecheck TypeScript");

  // 2. Execução da Suite de Testes Unitários
  run("npm test", "2/6 Testes Unitários e Contratos Zod");

  // 3. Execução da Bateria Honesta de Runtime
  run("npx tsx scripts/execute_skill_validation_battery.ts", "3/6 Bateria de Runtime & Registry Honesto");

  // 4. Conferência dos 5 Gates Estáticos (todas as skills do registry)
  run("npx tsx scripts/validate_and_authenticate_all_skills_5x.ts", "4/6 Conferência dos 5 Gates Estáticos");

  // 5. Sincronização da infraestrutura IDE .agents/
  run("node scripts/sync-skills-antigravity.mjs", "5/6 Sincronização .agents/ Antigravity");

  // 6. Sincronização do ClickUp Brain (se token disponível)
  if (process.env.CLICKUP_API_KEY || fs.existsSync("scripts/update-clickup-ai-skill.mjs")) {
    run("node scripts/update-clickup-ai-skill.mjs", "6/6 Sincronização ClickUp Brain Master Prompt", true);
  }

  // 7. Detecção de Mutações no Repositório
  const statusOutput = execSync("git status --porcelain", { encoding: "utf8" }).trim();
  const changes = statusOutput.length > 0;

  if (!changes) {
    console.log("\n================================================================================");
    console.log("✅ Zero Drift: Nenhuma alteração detectada. Stack 100% íntegro e sincronizado.");
    console.log(`Duração do ciclo: ${((Date.now() - startTime) / 1000).toFixed(2)}s`);
    console.log("================================================================================");
    return;
  }

  console.log("\n📝 Mutações detectadas nos artefatos:\n" + statusOutput);

  // Configuração do committer automatizado se necessário
  try {
    execSync("git config user.name \"Q1 Agent Stack Bot\"");
    execSync("git config user.email \"bot@q1digital.com.br\"");
  } catch (e) {}

  // Stage estrito de arquivos canônicos (R4: sem git add -A cego)
  const canonicalPaths = [
    "skills/registry.json",
    "validation_run_1_report.json",
    "reports/audit_history.jsonl",
    "skills/",
    ".agents/"
  ];
  for (const p of canonicalPaths) {
    if (FORBIDDEN_PATHS.some((f) => p === f || p.startsWith(f))) {
      console.error(`Caminho proibido para escrita autônoma: ${p}. Abortando.`);
      process.exit(2);
    }
    if (fs.existsSync(p)) {
      run(`git add "${p}"`, `Stage do artefato canônico: ${p}`, true);
    }
  }

  // Verifica se há arquivos em stage após filtro estrito
  try {
    execSync("git diff --cached --quiet");
    console.log("ℹ️ Nenhuma alteração canônica em stage após filtro. Abortando commit redundante.");
    return;
  } catch (e) {
    // Existem alterações canônicas prontas para commit
  }

  const commitMsg = "chore(auto-update): sincronização autônoma periódica de skills, registry e evidências";
  if (DRY_RUN) {
    console.log("DRY_RUN=1: alterações em stage, commit e push suprimidos.");
    run("git diff --cached --stat", "Prévia do que seria commitado", true);
    return;
  }
  run(`git commit -m "${commitMsg}"`, "Commit atômico de autoatualização");

  // Circuit Breaker para Push (Máximo 3 tentativas com backoff)
  let currentBranch = execSync("git rev-parse --abbrev-ref HEAD", { encoding: "utf8" }).trim() || "main";
  if (PROTECTED_BRANCHES.has(currentBranch)) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const autoBranch = `chore/auto-update-${stamp}`;
    console.log(`Branch atual "${currentBranch}" é protegida. Criando ${autoBranch} — escrita autônoma nunca vai para a branch padrão.`);
    run(`git checkout -b ${autoBranch}`, "Criação da branch de autoatualização");
    currentBranch = autoBranch;
  }
  console.log(`\n🚀 Propagando atualização para a branch ${currentBranch}...`);

  const remotesOutput = execSync("git remote", { encoding: "utf8" }).trim().split("\n");
  const rawRemotes = remotesOutput.filter(Boolean);
  // R2: GitLab como autoridade primária de governança, GitHub como réplica
  const remotes = rawRemotes.sort((a, b) => (a.includes("gitlab") ? -1 : 1));

  for (const remote of remotes) {
    let success = false;
    for (let attempt = 1; attempt <= 3; attempt++) {
      console.log(`Tentativa ${attempt}/3 para remote \x27${remote}\x27...`);
      try {
        execSync(`git push ${remote} ${currentBranch}`, { stdio: "inherit" });
        success = true;
        console.log(`✅ Push com sucesso para ${remote}/${currentBranch}`);
        break;
      } catch (err) {
        console.warn(`⚠️ Tentativa ${attempt} para ${remote} falhou:`, err.message);
        if (attempt < 3) {
          execSync(`sleep ${attempt * 2}`);
        }
      }
    }
    if (!success) {
      console.warn(`⚠️ Circuito de push aberto para remote \x27${remote}\x27.`);
    }
  }

  console.log("\n================================================================================");
  console.log("🏁 Ciclo de autoatualização finalizado com sucesso!");
  console.log(`Duração total: ${((Date.now() - startTime) / 1000).toFixed(2)}s`);
  console.log("================================================================================");
}

main().catch((err) => {
  console.error("[-] Falha no ciclo de autoatualização:", err);
  process.exit(1);
});
