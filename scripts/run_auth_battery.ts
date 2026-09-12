/**
 * BATERIA DE VERIFICAÇÃO DE AUTENTICAÇÃO E ACESSO
 * ===============================================
 * Executa checagens determinísticas de identidade, rejeição de credencial
 * inválida, permissões e comportamento fail-closed contra a API do GitHub.
 *
 * REGRA DE EVIDÊNCIA:
 * Um comando que falha não prova, por si só, o controle que queríamos testar:
 * pode ter faltado a CLI, a rede ou o repositório. Por isso todo teste negativo
 * exige o sinal esperado na saída (401, 403, 404, "Bad credentials"). Sem esse
 * sinal o caso vira NOT_EXECUTED, nunca PASS.
 */

import { AuthenticatedEvalPreflightEvaluator } from "../src/brain/canonical-audit.js";
import { execSync } from "node:child_process";

type AuthStatus = "PASS" | "FAIL" | "NOT_EXECUTED";

interface AuthTestResult {
  attempt: number;
  testName: string;
  category: "CREDENTIAL" | "REJECTION_NEGATIVE" | "RBAC_PERMISSIONS" | "FAIL_CLOSED";
  status: AuthStatus;
  latencyMs: number;
  evidence: string;
}

interface CommandOutcome {
  ok: boolean;
  output: string;
}

function runCommand(command: string, env?: NodeJS.ProcessEnv): CommandOutcome {
  try {
    const stdout = execSync(command, {
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
      env: env ?? process.env,
    });
    return { ok: true, output: String(stdout) };
  } catch (err: any) {
    const stderr = err?.stderr ? String(err.stderr) : "";
    const stdout = err?.stdout ? String(err.stdout) : "";
    const message = err?.message ? String(err.message) : String(err);
    return { ok: false, output: `${stdout}\n${stderr}\n${message}`.trim() };
  }
}

/** Sinais que comprovam recusa por autenticação/autorização, e não erro de ambiente. */
function deniedSignal(output: string): string | null {
  const patterns = [
    "bad credentials",
    "http 401",
    "401 unauthorized",
    "http 403",
    "403 forbidden",
    "http 404",
    "not found",
    "requires authentication",
  ];
  const lower = output.toLowerCase();
  const hit = patterns.find((p) => lower.includes(p));
  return hit ?? null;
}

function negativeTest(params: {
  attempt: number;
  testName: string;
  category: AuthTestResult["category"];
  command: string;
  env?: NodeJS.ProcessEnv;
}): AuthTestResult {
  const start = performance.now();
  const outcome = runCommand(params.command, params.env);
  let status: AuthStatus;
  let evidence: string;

  if (outcome.ok) {
    status = "FAIL";
    evidence = "Credencial inválida foi aceita: o controle não bloqueou a requisição.";
  } else {
    const signal = deniedSignal(outcome.output);
    if (signal) {
      status = "PASS";
      evidence = `Recusa comprovada pelo sinal "${signal}" na saída do comando.`;
    } else {
      status = "NOT_EXECUTED";
      evidence =
        "Comando falhou sem sinal de recusa de credencial. Causa provável de ambiente " +
        `(CLI ausente, rede ou permissão local). Saída: ${outcome.output.slice(0, 240)}`;
    }
  }

  return {
    attempt: params.attempt,
    testName: params.testName,
    category: params.category,
    status,
    latencyMs: Math.round(performance.now() - start),
    evidence,
  };
}

async function runAuthBattery() {
  console.log("==================================================================");
  console.log("BATERIA DE VERIFICAÇÃO DE AUTENTICAÇÃO E ACESSO");
  console.log("==================================================================\n");

  const preflight = AuthenticatedEvalPreflightEvaluator.evaluate({
    evalId: crypto.randomUUID(),
    targetUrl: "https://api.github.com",
    requiredRuntimes: ["node"],
    availableRuntimes: ["node", "python3", "git", "gh"],
    credentialsIsolated: true,
    csrfProtected: true,
    sessionRevocationSupported: true,
    trajectoriesCount: 10,
  });

  console.log(
    `[PREFLIGHT] Decisão: ${preflight.decision} (${preflight.checksPassed}/${preflight.totalChecks} checks aprovados)`,
  );
  if (preflight.decision !== "ALLOW") {
    console.error("[-] Preflight bloqueado:", preflight.blockedReasons);
    process.exit(1);
  }

  const results: AuthTestResult[] = [];

  // 1. Identidade autenticada ativa
  {
    const start = performance.now();
    const outcome = runCommand("gh api user --jq '.login'");
    const login = outcome.output.trim();
    results.push({
      attempt: 1,
      testName: "Validação de token e identidade ativa",
      category: "CREDENTIAL",
      status: !outcome.ok ? "NOT_EXECUTED" : login === "sheenabrantleybfl8f-png" ? "PASS" : "FAIL",
      latencyMs: Math.round(performance.now() - start),
      evidence: outcome.ok
        ? `Login retornado pela API: ${login}`
        : `Não foi possível consultar a identidade. Saída: ${outcome.output.slice(0, 240)}`,
    });
  }

  // 2. Rejeição de token forjado
  results.push(
    negativeTest({
      attempt: 2,
      testName: "Rejeição de token falso / forjado",
      category: "REJECTION_NEGATIVE",
      command: "gh api user -H 'Authorization: Bearer token_forjado_invalido_12345'",
    }),
  );

  // 3. Rejeição de assinatura adulterada
  results.push(
    negativeTest({
      attempt: 3,
      testName: "Rejeição de credencial adulterada",
      category: "REJECTION_NEGATIVE",
      command: "gh api user -H 'Authorization: token ghp_TAMPERED_HASH_PAYLOAD_INVALID'",
    }),
  );

  // 4. Bloqueio de acesso anônimo a repositório privado
  results.push(
    negativeTest({
      attempt: 4,
      testName: "Bloqueio de acesso anônimo a repositório privado",
      category: "RBAC_PERMISSIONS",
      command:
        "curl -s -i https://api.github.com/repos/sheenabrantleybfl8f-png/ski/issues | head -n 1 && exit 1",
    }),
  );

  // 5. Chaves SSH e GPG cadastradas na conta
  {
    const start = performance.now();
    const ssh = runCommand("gh ssh-key list");
    const gpg = runCommand("gh gpg-key list");
    if (!ssh.ok || !gpg.ok) {
      results.push({
        attempt: 5,
        testName: "Inventário de chaves criptográficas da conta",
        category: "CREDENTIAL",
        status: "NOT_EXECUTED",
        latencyMs: Math.round(performance.now() - start),
        evidence:
          "Não foi possível listar chaves. Ausência de listagem não prova ausência de chave. " +
          `Saída: ${(ssh.ok ? gpg.output : ssh.output).slice(0, 240)}`,
      });
    } else {
      const countLines = (out: string) =>
        out.split("\n").map((l) => l.trim()).filter((l) => l.length > 0).length;
      const sshCount = countLines(ssh.output);
      const gpgCount = countLines(gpg.output);
      results.push({
        attempt: 5,
        testName: "Inventário de chaves criptográficas da conta",
        category: "CREDENTIAL",
        status: "PASS",
        latencyMs: Math.round(performance.now() - start),
        evidence: `Chaves SSH listadas: ${sshCount} | Chaves GPG listadas: ${gpgCount} (contagem lida da saída real).`,
      });
    }
  }

  // 6. Colaboradores externos no repositório
  {
    const start = performance.now();
    const outcome = runCommand(
      "gh api repos/sheenabrantleybfl8f-png/ski/collaborators --jq '.[].login'",
    );
    if (!outcome.ok) {
      results.push({
        attempt: 6,
        testName: "Verificação de colaboradores externos",
        category: "RBAC_PERMISSIONS",
        status: "NOT_EXECUTED",
        latencyMs: Math.round(performance.now() - start),
        evidence:
          "Listagem de colaboradores indisponível; não é possível afirmar zero colaboradores. " +
          `Saída: ${outcome.output.slice(0, 240)}`,
      });
    } else {
      const externals = outcome.output
        .split("\n")
        .map((c) => c.trim())
        .filter((c) => c.length > 0 && c !== "sheenabrantleybfl8f-png");
      results.push({
        attempt: 6,
        testName: "Verificação de colaboradores externos",
        category: "RBAC_PERMISSIONS",
        status: externals.length === 0 ? "PASS" : "FAIL",
        latencyMs: Math.round(performance.now() - start),
        evidence:
          externals.length === 0
            ? "Listagem retornou apenas o proprietário."
            : `Colaboradores externos encontrados: ${externals.join(", ")}`,
      });
    }
  }

  // 7. Escopos efetivos do token
  {
    const start = performance.now();
    const outcome = runCommand("gh auth status 2>&1");
    const scopeLine = outcome.output
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l.toLowerCase().includes("scopes"));
    results.push({
      attempt: 7,
      testName: "Leitura dos escopos efetivos de autorização",
      category: "RBAC_PERMISSIONS",
      status: scopeLine ? "PASS" : "NOT_EXECUTED",
      latencyMs: Math.round(performance.now() - start),
      evidence: scopeLine
        ? `Escopos lidos da saída real: ${scopeLine}`
        : "Nenhuma linha de escopos encontrada; escopos não verificados (não presumir conformidade).",
    });
  }

  // 8. Injeção de cabeçalhos HTTP
  results.push(
    negativeTest({
      attempt: 8,
      testName: "Proteção contra injeção de cabeçalhos HTTP",
      category: "FAIL_CLOSED",
      command: "gh api user -H 'X-Forwarded-For: 10.0.0.1\\r\\nX-Admin: true'",
    }),
  );

  // 9. Integridade do commit HEAD
  {
    const start = performance.now();
    const outcome = runCommand("git rev-parse HEAD");
    const head = outcome.output.trim();
    results.push({
      attempt: 9,
      testName: "Leitura do commit HEAD do repositório",
      category: "FAIL_CLOSED",
      status: !outcome.ok ? "NOT_EXECUTED" : head.length === 40 ? "PASS" : "FAIL",
      latencyMs: Math.round(performance.now() - start),
      evidence: outcome.ok
        ? `HEAD=${head}. Identifica a versão auditada; não atesta assinatura nem revisão.`
        : `git rev-parse indisponível. Saída: ${outcome.output.slice(0, 240)}`,
    });
  }

  // 10. Fail-closed com token revogado
  results.push(
    negativeTest({
      attempt: 10,
      testName: "Comportamento fail-closed com token revogado",
      category: "FAIL_CLOSED",
      command: "gh api user",
      env: { ...process.env, GITHUB_TOKEN: "mock_invalid_revoked_token_fail_closed" },
    }),
  );

  console.log("\n==================================================================");
  console.log("RESULTADO DETALHADO");
  console.log("==================================================================\n");

  let passed = 0;
  let failed = 0;
  let notExecuted = 0;

  for (const r of results) {
    if (r.status === "PASS") passed++;
    else if (r.status === "FAIL") failed++;
    else notExecuted++;
    console.log(
      `[${r.attempt.toString().padStart(2, "0")}/10] [${r.status}] (${r.latencyMs}ms) - ${r.testName}`,
    );
    console.log(`    Categoria: ${r.category}`);
    console.log(`    Evidência: ${r.evidence}\n`);
  }

  console.log("==================================================================");
  console.log(
    `APROVADOS: ${passed} | REPROVADOS: ${failed} | SEM EXECUÇÃO: ${notExecuted} (de ${results.length})`,
  );
  console.log(
    "Cobertura: apenas os itens PASS estão comprovados. Itens sem execução permanecem lacuna declarada.",
  );
  console.log("==================================================================");

  if (failed > 0) process.exitCode = 1;
}

runAuthBattery();
