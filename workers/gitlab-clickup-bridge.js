/**
 * Q1 Digital — GitLab ↔ ClickUp Webhook Bridge
 * Cloudflare Worker que recebe webhooks do GitLab e cria/atualiza
 * tasks, comments e status no ClickUp automaticamente.
 *
 * Funcionalidades:
 * - Push events → Comment na task do ClickUp com diff summary
 * - MR events → Cria/atualiza task com link do MR
 * - Pipeline events → Atualiza status da task (success/failed)
 * - Issue events → Sincroniza issues GitLab → ClickUp tasks
 * - Tag events → Marca release na task
 *
 * Segurança: Valida GitLab webhook token via X-Gitlab-Token header.
 */

// ─── Configuração (injetada via env vars do Worker) ──────────────────────────
// Nenhum segredo fica no código. Defina no ambiente do Worker:
//   CLICKUP_API_KEY          token pessoal do ClickUp
//   GITLAB_WEBHOOK_SECRET    segredo principal do webhook do GitLab
//   GITLAB_WEBHOOK_SECRETS   (opcional) segredos extras, separados por vírgula
const ENV = (typeof process !== "undefined" && process.env) || {};
const CLICKUP_API_KEY = ENV.CLICKUP_API_KEY || "";
const CLICKUP_TEAM_ID = "90182843468";
const GITLAB_WEBHOOK_SECRET = ENV.GITLAB_WEBHOOK_SECRET || "";
const VALID_SECRETS = new Set(
  [GITLAB_WEBHOOK_SECRET, ...String(ENV.GITLAB_WEBHOOK_SECRETS || "").split(",")]
    .map((s) => s.trim())
    .filter(Boolean)
);
const CLICKUP_BASE = "https://api.clickup.com/api/v2";

// ─── Headers padrão para ClickUp API ─────────────────────────────────────────
function clickupHeaders(env) {
  return {
    Authorization: env?.CLICKUP_API_KEY || CLICKUP_API_KEY,
    "Content-Type": "application/json",
  };
}

// ─── Extrair ClickUp Task ID de branch/commit/MR ─────────────────────────────
function extractTaskId(text) {
  if (!text) return null;
  // Padrões: CU-abc123, #abc123, cu-abc123
  const patterns = [
    /CU-([a-z0-9]+)/i,
    /#([a-z0-9]{6,})/i,
    /\[([a-z0-9]{6,})\]/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[1];
  }
  return null;
}

// ─── ClickUp API Helpers ─────────────────────────────────────────────────────
async function clickupPostComment(taskId, text) {
  const url = `${CLICKUP_BASE}/task/${taskId}/comment`;
  const resp = await fetch(url, {
    method: "POST",
    headers: clickupHeaders(),
    body: JSON.stringify({
      comment_text: text,
      notify_all: false,
    }),
  });
  return resp.json();
}

async function clickupUpdateTaskStatus(taskId, status) {
  const url = `${CLICKUP_BASE}/task/${taskId}`;
  const resp = await fetch(url, {
    method: "PUT",
    headers: clickupHeaders(),
    body: JSON.stringify({ status }),
  });
  return resp.json();
}

async function clickupCreateTask(listId, data) {
  const url = `${CLICKUP_BASE}/list/${listId}/task`;
  const resp = await fetch(url, {
    method: "POST",
    headers: clickupHeaders(),
    body: JSON.stringify(data),
  });
  return resp.json();
}

async function clickupGetTask(taskId) {
  const url = `${CLICKUP_BASE}/task/${taskId}`;
  const resp = await fetch(url, {
    method: "GET",
    headers: clickupHeaders(),
  });
  if (resp.status !== 200) return null;
  return resp.json();
}

// ─── Event Handlers ──────────────────────────────────────────────────────────

async function handlePushEvent(payload) {
  const branch = (payload.ref || "").replace("refs/heads/", "");
  const taskId = extractTaskId(branch);
  const commits = payload.commits || [];
  const project = payload.project || {};

  if (!taskId) {
    // Sem task ID, registra resumo genérico
    return { action: "skipped", reason: "no_task_id_in_branch", branch };
  }

  // Verifica se a task existe
  const task = await clickupGetTask(taskId);
  if (!task || task.err) {
    return { action: "skipped", reason: "task_not_found", taskId };
  }

  // Monta comentário com resumo dos commits
  const commitLines = commits
    .slice(0, 10)
    .map((c) => {
      const shortSha = c.id.substring(0, 8);
      const msg = c.message.split("\n")[0].substring(0, 80);
      return `• \`${shortSha}\` ${msg} — _${c.author.name}_`;
    })
    .join("\n");

  const totalCommits = commits.length;
  const extra = totalCommits > 10 ? `\n_(+${totalCommits - 10} more commits)_` : "";

  const comment = [
    `🔀 **Push to \`${branch}\`** — [${project.name}](${project.web_url})`,
    ``,
    `**${totalCommits} commit(s):**`,
    commitLines + extra,
    ``,
    `[View diff](${payload.compare_url || project.web_url + "/-/commits/" + branch})`,
  ].join("\n");

  const result = await clickupPostComment(taskId, comment);

  // Se a branch contém "fix" ou "hotfix", move para "in progress"
  if (/fix|hotfix/i.test(branch) && task.status?.status !== "in progress") {
    await clickupUpdateTaskStatus(taskId, "in progress");
  }

  return { action: "commented", taskId, commits: totalCommits, result };
}

async function handleMergeRequestEvent(payload) {
  const mr = payload.object_attributes || {};
  const project = payload.project || {};
  const taskId =
    extractTaskId(mr.source_branch) ||
    extractTaskId(mr.title) ||
    extractTaskId(mr.description);

  if (!taskId) {
    return { action: "skipped", reason: "no_task_id_in_mr" };
  }

  const task = await clickupGetTask(taskId);
  if (!task || task.err) {
    return { action: "skipped", reason: "task_not_found", taskId };
  }

  const stateEmoji = {
    opened: "🟢",
    merged: "✅",
    closed: "🔴",
    reopened: "🟡",
  };

  const emoji = stateEmoji[mr.state] || "📋";
  const action = mr.action || mr.state;

  const comment = [
    `${emoji} **Merge Request ${action}:** [!${mr.iid} ${mr.title}](${mr.url})`,
    ``,
    `**Branch:** \`${mr.source_branch}\` → \`${mr.target_branch}\``,
    mr.description ? `**Descrição:** ${mr.description.substring(0, 200)}` : "",
    `**Autor:** ${(payload.user || {}).name || "Unknown"}`,
    ``,
    `[Abrir MR](${mr.url})`,
  ]
    .filter(Boolean)
    .join("\n");

  await clickupPostComment(taskId, comment);

  // Auto status transitions
  if (mr.state === "merged") {
    await clickupUpdateTaskStatus(taskId, "complete");
  } else if (mr.state === "opened" && task.status?.status === "to do") {
    await clickupUpdateTaskStatus(taskId, "in review");
  }

  return { action: "commented", taskId, mr_state: mr.state };
}

async function handlePipelineEvent(payload) {
  const pipeline = payload.object_attributes || {};
  const project = payload.project || {};
  const branch = (pipeline.ref || "").replace("refs/heads/", "");
  const taskId = extractTaskId(branch);

  if (!taskId) {
    return { action: "skipped", reason: "no_task_id_in_pipeline_branch" };
  }

  const task = await clickupGetTask(taskId);
  if (!task || task.err) {
    return { action: "skipped", reason: "task_not_found", taskId };
  }

  const statusEmoji = {
    success: "✅",
    failed: "❌",
    running: "⏳",
    pending: "🔄",
    canceled: "⛔",
    skipped: "⏭️",
  };

  const emoji = statusEmoji[pipeline.status] || "📋";
  const builds = (payload.builds || [])
    .map((b) => `  • ${b.name}: ${b.status}`)
    .join("\n");

  const comment = [
    `${emoji} **Pipeline #${pipeline.id} — ${pipeline.status.toUpperCase()}**`,
    `**Branch:** \`${branch}\``,
    `**Duration:** ${pipeline.duration || "N/A"}s`,
    builds ? `\n**Jobs:**\n${builds}` : "",
    ``,
    `[Ver Pipeline](${project.web_url}/-/pipelines/${pipeline.id})`,
  ]
    .filter(Boolean)
    .join("\n");

  await clickupPostComment(taskId, comment);

  if (pipeline.status === "failed") {
    await clickupUpdateTaskStatus(taskId, "in progress");
  }

  return { action: "commented", taskId, pipeline_status: pipeline.status };
}

async function handleTagEvent(payload) {
  const tag = (payload.ref || "").replace("refs/tags/", "");
  const project = payload.project || {};
  const taskId = extractTaskId(payload.message || payload.ref);

  const comment = [
    `🏷️ **Tag criada:** \`${tag}\``,
    `**Projeto:** [${project.name}](${project.web_url})`,
    `**Por:** ${(payload.user_name || payload.user_username) || "Unknown"}`,
    payload.message ? `**Mensagem:** ${payload.message.substring(0, 200)}` : "",
    ``,
    `[Ver Tag](${project.web_url}/-/tags/${tag})`,
  ]
    .filter(Boolean)
    .join("\n");

  if (taskId) {
    await clickupPostComment(taskId, comment);
    return { action: "commented", taskId, tag };
  }

  return { action: "logged", tag, reason: "no_task_id" };
}

async function handleIssueEvent(payload) {
  const issue = payload.object_attributes || {};
  const project = payload.project || {};
  const taskId = extractTaskId(issue.title) || extractTaskId(issue.description);

  const stateEmoji = {
    opened: "🐛",
    closed: "✅",
    reopened: "🔄",
  };

  const emoji = stateEmoji[issue.action] || "📋";

  if (taskId) {
    const comment = [
      `${emoji} **Issue ${issue.action}:** [#${issue.iid} ${issue.title}](${issue.url})`,
      issue.description ? `**Descrição:** ${issue.description.substring(0, 200)}` : "",
      `**Labels:** ${(issue.labels || []).map((l) => l.title).join(", ") || "none"}`,
    ]
      .filter(Boolean)
      .join("\n");

    await clickupPostComment(taskId, comment);
    return { action: "commented", taskId, issue_state: issue.action };
  }

  return { action: "skipped", reason: "no_task_id_in_issue" };
}

// ─── Main Router ─────────────────────────────────────────────────────────────

async function handleWebhook(request) {
  // Permitir preflight e probes de verificação de provedores (ClickUp, GitLab, Svix)
  if (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS") {
    return new Response(JSON.stringify({ ok: true, status: "active", message: "Q1 Webhook Bridge Ready" }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, GET, OPTIONS, HEAD",
        "Access-Control-Allow-Headers": "*",
      },
    });
  }

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Parsear corpo da requisição
  let payload = {};
  try {
    payload = await request.json();
  } catch {
    // Se o corpo for vazio em verificação de webhook
    payload = {};
  }

  // Se for um evento de ping/handshake do ClickUp ou GitLab, aprovar imediatamente com 200 OK
  const eventType = request.headers.get("X-Gitlab-Event") || payload.event || "";
  if (eventType === "ping" || eventType === "webhook_ping" || payload.webhook_id || Object.keys(payload).length === 0) {
    return new Response(JSON.stringify({ ok: true, status: "active", event: "ping_received" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Validar token de segurança do GitLab para eventos reais
  const gitlabToken =
    request.headers.get("X-Gitlab-Token") ||
    request.headers.get("webhook-secret") ||
    request.headers.get("x-signature") ||
    new URL(request.url).searchParams.get("token");

  if (!gitlabToken || !VALID_SECRETS.has(gitlabToken)) {
    return new Response(
      JSON.stringify({ error: "Unauthorized", hint: "Invalid or missing X-Gitlab-Token" }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  let result;

  switch (eventType) {
    case "Push Hook":
      result = await handlePushEvent(payload);
      break;
    case "Merge Request Hook":
      result = await handleMergeRequestEvent(payload);
      break;
    case "Pipeline Hook":
      result = await handlePipelineEvent(payload);
      break;
    case "Tag Push Hook":
      result = await handleTagEvent(payload);
      break;
    case "Issue Hook":
      result = await handleIssueEvent(payload);
      break;
    default:
      result = {
        action: "ignored",
        event: eventType,
        reason: "unsupported_event_type",
      };
  }

  return new Response(
    JSON.stringify({
      ok: true,
      event: eventType,
      timestamp: new Date().toISOString(),
      ...result,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

// ─── Health Check & Info ─────────────────────────────────────────────────────

function handleInfo() {
  return new Response(
    JSON.stringify({
      service: "Q1 Digital — GitLab ↔ ClickUp Bridge",
      version: "1.0.0",
      workspace: "Q1 Digital",
      team_id: CLICKUP_TEAM_ID,
      supported_events: [
        "Push Hook",
        "Merge Request Hook",
        "Pipeline Hook",
        "Tag Push Hook",
        "Issue Hook",
      ],
      security: "X-Gitlab-Token header required",
      docs: "https://github.com/kreftamarcio/q1-agent-stack",
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}

// ─── Entry Point ────────────────────────────────────────────────────────────

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Health check
    if (url.pathname === "/" || url.pathname === "/health") {
      return handleInfo();
    }

    // Webhook endpoint
    if (url.pathname === "/webhook" || url.pathname === "/gitlab") {
      return handleWebhook(request);
    }

    return new Response(JSON.stringify({ error: "Not Found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  },
};
