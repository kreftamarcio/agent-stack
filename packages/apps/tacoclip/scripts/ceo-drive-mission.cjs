/**
 * Agente CEO TACOCLIP — Pós-doutorado em Jornalismo + Publicidade/Propaganda/Marketing
 * 1) Sync/extrai Google Drive (se token válido)
 * 2) Lê índice drive_files + clientes + projetos
 * 3) Define backlog completo de tarefas
 *
 * Uso: node scripts/ceo-drive-mission.cjs
 */
const fs = require("fs")
const path = require("path")
const { Client } = require("pg")
const crypto = require("crypto")

const ROOT = path.join(__dirname, "..")
const OUT = path.join(ROOT, "CEO-DRIVE-MISSAO.md")

function loadEnv() {
  const p = path.join(ROOT, ".env.local")
  if (!fs.existsSync(p)) throw new Error(".env.local ausente")
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const t = line.trim()
    if (!t || t.startsWith("#")) continue
    const i = t.indexOf("=")
    if (i < 0) continue
    const k = t.slice(0, i).trim()
    let v = t.slice(i + 1).trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1)
    }
    if (!process.env[k]) process.env[k] = v
  }
}

function decryptToken(stored) {
  // Formato app: v1.<iv_b64url>.<tag_b64url>.<cipher_b64url>
  if (!stored) return null
  try {
    const parts = stored.split(".")
    if (parts.length !== 4 || parts[0] !== "v1") return stored // legado plaintext
    const secret =
      process.env.DRIVE_TOKEN_SECRET ||
      process.env.BETTER_AUTH_SECRET ||
      "tacoclip-dev-insecure"
    const key = crypto.createHash("sha256").update(secret).digest()
    const iv = Buffer.from(parts[1], "base64url")
    const tag = Buffer.from(parts[2], "base64url")
    const data = Buffer.from(parts[3], "base64url")
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(data), decipher.final()]).toString(
      "utf8",
    )
  } catch {
    return stored
  }
}

async function listDriveAll(accessToken, maxPages = 80) {
  const out = []
  let pageToken
  for (let page = 0; page < maxPages; page++) {
    const params = new URLSearchParams({
      pageSize: "100",
      fields:
        "nextPageToken,files(id,name,mimeType,webViewLink,parents,modifiedTime,size,trashed)",
      spaces: "drive",
      corpora: "user",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
      q: "trashed=false",
    })
    if (pageToken) params.set("pageToken", pageToken)
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    )
    if (!res.ok) {
      const t = await res.text()
      throw new Error(`Drive list HTTP ${res.status}: ${t.slice(0, 400)}`)
    }
    const json = await res.json()
    out.push(...(json.files || []))
    pageToken = json.nextPageToken
    if (!pageToken) break
  }
  return out
}

async function refreshToken(refresh) {
  const body = new URLSearchParams({
    refresh_token: refresh,
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    grant_type: "refresh_token",
  })
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })
  const json = await res.json()
  if (!res.ok || !json.access_token) {
    throw new Error(json.error || `refresh ${res.status}`)
  }
  return json
}

async function extractText(accessToken, file) {
  const mime = file.mimeType || ""
  try {
    if (mime === "application/vnd.google-apps.document") {
      const r = await fetch(
        `https://www.googleapis.com/drive/v3/files/${file.id}/export?mimeType=text/plain`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      )
      if (!r.ok) return null
      return (await r.text()).slice(0, 12000)
    }
    if (mime === "application/vnd.google-apps.spreadsheet") {
      const r = await fetch(
        `https://www.googleapis.com/drive/v3/files/${file.id}/export?mimeType=text/csv`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      )
      if (!r.ok) return null
      return (await r.text()).slice(0, 12000)
    }
    if (mime.startsWith("text/") || mime === "application/json") {
      const r = await fetch(
        `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      )
      if (!r.ok) return null
      return (await r.text()).slice(0, 12000)
    }
  } catch {
    return null
  }
  return null
}

function pathMap(files) {
  const byId = new Map(files.map((f) => [f.id, f]))
  const cache = new Map()
  function p(f) {
    if (cache.has(f.id)) return cache.get(f.id)
    const parentId = f.parents && f.parents[0]
    if (!parentId || !byId.has(parentId)) {
      cache.set(f.id, f.name)
      return f.name
    }
    const s = `${p(byId.get(parentId))} / ${f.name}`
    cache.set(f.id, s)
    return s
  }
  return files.map((f) => ({ ...f, path: p(f) }))
}

function classifyMime(mime) {
  if (!mime) return "outro"
  if (mime.includes("folder")) return "pasta"
  if (mime.includes("document")) return "doc"
  if (mime.includes("spreadsheet")) return "planilha"
  if (mime.includes("presentation")) return "apresentacao"
  if (mime.includes("pdf")) return "pdf"
  if (mime.startsWith("image/")) return "imagem"
  if (mime.startsWith("video/")) return "video"
  if (mime.startsWith("audio/")) return "audio"
  if (mime.includes("text")) return "texto"
  return "outro"
}

function heuristicTasks(inventory) {
  const tasks = []
  const add = (area, prio, title, why, how) =>
    tasks.push({ area, prio, title, why, how })

  // Estrutura
  add(
    "Arquitetura de conteúdo",
    "P0",
    "Padronizar árvore TACOCLIP / Clientes / {cliente} / Projetos / {Briefing|Clipping|Entregas|Mídia|Contratos}",
    "Sem taxonomia única o clipping e o CRM não se encontram",
    "Criar pastas-modelo e migrar legados",
  )
  add(
    "Governança",
    "P0",
    "Inventário de permissões: apenas tacoassessoria@gmail.com + compartilhamentos auditados",
    "Dados sensíveis de clientes exigem fail-closed",
    "Revisar sharing no Drive + DRIVE_ALLOWED_EMAILS",
  )

  if (inventory.folders < 5) {
    add(
      "Onboarding Drive",
      "P0",
      "Criar estrutura raiz e pastas Clientes se ainda vazias",
      "Base da verdade ainda frágil",
      "Sync CEO + ensureFolder",
    )
  }

  if (inventory.byType.doc + inventory.byType.planilha + inventory.byType.pdf > 0) {
    add(
      "Jornalismo / Clipping",
      "P0",
      "Indexar todos os clippings e releases em drive_files com texto extraído",
      "Sem texto indexado a IA não prioriza pauta",
      "Rodar drive_sync maxPages alto + extractText",
    )
    add(
      "Jornalismo",
      "P1",
      "Classificar peças: release | nota | clipping | entrevista | op-ed | fact-check",
      "Linha editorial e métricas de alcance dependem de tipagem",
      "Tags no path + meta JSON",
    )
    add(
      "Jornalismo",
      "P1",
      "Mapa de veículos e fontes por cliente (quem publica o quê)",
      "Pauta sem mapa de mídia é tiro no escuro",
      "Planilha mídia + sync social",
    )
  }

  add(
    "Publicidade & Propaganda",
    "P0",
    "Separar pastas de criativo: Brief / Roteiro / Arte / Aprovação / Veiculação / Pós",
    "Fluxo de campanha sem gates de aprovação vaza dinheiro e marca",
    "Template de projeto de campanha",
  )
  add(
    "Marketing",
    "P0",
    "Definir ICP 2026 e ligar leads do Drive a pipeline TACOCLIP",
    "Arquivos soltos não viram receita",
    "icp_seed + agency_leads a partir de listas no Drive",
  )
  add(
    "Marketing",
    "P1",
    "Calendário editorial unificado (jornalismo + paid + orgânico)",
    "Sem calendário, canibalização de mensagens",
    "Sheet master + projetos no CRM",
  )
  add(
    "CRM",
    "P0",
    "Ligar cada pasta de cliente a agency_clients (driveFolderId)",
    "Épico B: CRM só guarda IDs",
    "drive_sync clientsCreated",
  )
  add(
    "CRM",
    "P1",
    "Criar projetos a partir de pastas Projetos/* com status pipeline",
    "Visibilidade de entrega e prazo",
    "ensureProjectDriveFolder + stages",
  )
  add(
    "Operação",
    "P1",
    "SLA de sync: ciclo CEO a cada manhã + alerta se 403/API off",
    "Drive API desligada quebrou listagem antes",
    "Health gate + agent_runs",
  )
  add(
    "Qualidade",
    "P1",
    "Checklist de entrega publicitária (prova de veiculação + métricas)",
    "Pós-doutorado em PP exige evidência de resultado",
    "Pasta Pós-campanha obrigatória",
  )
  add(
    "Qualidade",
    "P2",
    "Guia de estilo editorial TACO (tom, attribution, embargo, correção)",
    "Consistência jornalística multi-cliente",
    "Doc master na raiz TACOCLIP",
  )
  add(
    "Segurança",
    "P0",
    "Manter STRICT: tokens cifrados, admin-only sync, allowlist e-mail",
    "Dados importantíssimos no Drive",
    "DRIVE_STRICT_MODE + painel Integrações",
  )
  add(
    "Produto TACOCLIP",
    "P1",
    "Dashboard Comando: AI Brief com tarefas do Drive (confiança + razão)",
    "CEO precisa ver prioridades em 3s",
    "Implementar /taco-designer Mission Control",
  )
  add(
    "Produto TACOCLIP",
    "P2",
    "Busca semântica nos extracted_text (Vector/Upstash)",
    "Pauta e briefings não se acham por nome de arquivo",
    "Embeddings por arquivo",
  )

  // Dynamic from inventory names
  const names = inventory.sampleNames.map((n) => n.toLowerCase())
  if (names.some((n) => n.includes("brief") || n.includes("briefing"))) {
    add(
      "Criativo",
      "P0",
      "Extrair briefings e gerar checklist de gaps (público, insight, KPI, tom)",
      "Brief incompleto = campanha sem norte",
      "CEO extract + template",
    )
  }
  if (names.some((n) => n.includes("clip") || n.includes("midia") || n.includes("mídia"))) {
    add(
      "Clipping",
      "P0",
      "Pipeline de clipping: capturar → classificar sentimento → reportar cliente",
      "Valor core da assessoria",
      "drive_files + inteligência + social",
    )
  }
  if (names.some((n) => n.includes("contrato") || n.includes("proposta"))) {
    add(
      "Comercial",
      "P1",
      "Indexar contratos/propostas e alertar renovações",
      "Receita e risco jurídico",
      "Pasta Contratos + meta datas",
    )
  }

  return tasks
}

async function groqCEO(context) {
  const keys = [
    process.env.GROQ_API_KEY,
    process.env.GROQ_API_KEY_2,
  ].filter(Boolean)
  if (!keys.length) return null
  const prompt = `Você é o Agente CEO do TACOCLIP (TACO Assessoria), com:
- Pós-doutorado em Jornalismo
- Pós-doutorado em Publicidade, Propaganda e Marketing

Missão: ler o inventário do Google Drive da agência e definir TODAS as tarefas prioritárias para operar clipping, CRM, campanhas e conteúdo com excelência global.

Contexto inventário:
${context}

Responda em português (Brasil), markdown estruturado:
1) Diagnóstico executivo (jornalismo + PP/marketing)
2) Gaps críticos (P0)
3) Backlog completo de tarefas (tabela: ID | Área | Prioridade | Tarefa | Critério de pronto | Owner sugerido)
4) Roadmap 7 / 30 / 90 dias
5) KPIs de mídia e de negócio
6) Riscos (LGPD, marca, prazo, API)
Seja específico e acionável. Sem enrolação.`

  for (const key of keys) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        temperature: 0.3,
        max_tokens: 4500,
        messages: [
          {
            role: "system",
            content:
              "CEO sênior de assessoria de imprensa e marketing. Preciso, técnico, orientado a execução.",
          },
          { role: "user", content: prompt },
        ],
      }),
    })
    if (!res.ok) {
      const t = await res.text()
      console.error("Groq error", res.status, t.slice(0, 200))
      continue
    }
    const json = await res.json()
    return json.choices?.[0]?.message?.content || null
  }
  return null
}

async function main() {
  loadEnv()
  const dbUrl = process.env.DATABASE_URL
  if (!dbUrl) throw new Error("DATABASE_URL ausente")

  const client = new Client({
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()
  console.log("DB connected")

  const report = {
    ts: new Date().toISOString(),
    driveConnected: false,
    email: null,
    filesListed: 0,
    textExtracted: 0,
    upserted: 0,
    errors: [],
  }

  // Org + google account
  const orgRes = await client.query(
    `SELECT id, name FROM organizations ORDER BY created_at ASC LIMIT 1`,
  )
  const org = orgRes.rows[0]
  if (!org) throw new Error("Nenhuma organization no banco")
  console.log("org", org.id, org.name)

  const ga = await client.query(
    `SELECT * FROM google_accounts WHERE organization_id = $1 LIMIT 1`,
    [org.id],
  )
  const account = ga.rows[0]
  let accessToken = null

  if (account) {
    report.driveConnected = true
    report.email = account.email
    // Sempre renova no início da missão (evita 401 com access expirado/revogado)
    const refresh = decryptToken(account.encrypted_refresh_token)
    if (refresh && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
      try {
        const tokens = await refreshToken(refresh)
        accessToken = tokens.access_token
        const exp = new Date(Date.now() + (tokens.expires_in || 3600) * 1000)
        await client.query(
          `UPDATE google_accounts SET access_token = $1, expires_at = $2, updated_at = NOW() WHERE id = $3`,
          [accessToken, exp, account.id],
        )
        console.log("token refreshed OK")
      } catch (e) {
        report.errors.push(`refresh: ${e.message}`)
        console.error("refresh fail", e.message)
        accessToken = decryptToken(account.access_token)
      }
    } else {
      accessToken = decryptToken(account.access_token)
    }
  } else {
    report.errors.push("Nenhuma conta Google no DB — conecte em /integracoes")
  }

  let files = []
  if (accessToken) {
    try {
      files = await listDriveAll(accessToken, 100)
      report.filesListed = files.length
      console.log("Drive files listed:", files.length)
      files = pathMap(files)

      // Amostra estratégica de textos (não upsert 9k um a um — evita timeout)
      let extracted = 0
      const MAX_TEXT = 40
      const docCandidates = files.filter((f) => {
        const m = f.mimeType || ""
        return (
          m.includes("google-apps.document") ||
          m.includes("google-apps.spreadsheet") ||
          m.startsWith("text/")
        )
      })
      // Prioriza nomes de briefing/clipping/pauta/campanha
      const scored = docCandidates
        .map((f) => {
          const n = (f.path || f.name || "").toLowerCase()
          let s = 0
          if (/brief|clip|pauta|release|campanha|m[ií]dia|contrato|proposta/.test(n))
            s += 5
          if (/cliente|projeto|taco/.test(n)) s += 2
          return { f, s }
        })
        .sort((a, b) => b.s - a.s)
        .slice(0, MAX_TEXT)

      const textSamples = []
      for (const { f } of scored) {
        const text = await extractText(accessToken, f)
        if (text) {
          extracted++
          textSamples.push({
            name: f.name,
            path: f.path,
            excerpt: text.replace(/\s+/g, " ").slice(0, 400),
          })
        }
      }
      report.textExtracted = extracted
      report.upserted = 0
      report.textSamples = textSamples
      console.log("text samples", extracted, "of", files.length, "files")
    } catch (e) {
      report.errors.push(e.message)
      console.error("Drive error:", e.message)
    }
  }

  // Read DB inventory
  const df = await client.query(
    `SELECT name, mime_type, path, LEFT(extracted_text, 500) AS excerpt, client_id
     FROM drive_files WHERE organization_id = $1
     ORDER BY synced_at DESC NULLS LAST LIMIT 500`,
    [org.id],
  )
  const clients = await client.query(
    `SELECT id, name, drive_folder_id FROM agency_clients
     WHERE organization_id = $1 AND deleted_at IS NULL LIMIT 200`,
    [org.id],
  )
  const projects = await client
    .query(
      `SELECT id, name, client_id, status FROM agency_projects
       WHERE organization_id = $1 LIMIT 200`,
      [org.id],
    )
    .catch(() => ({ rows: [] }))

  const byType = {
    pasta: 0,
    doc: 0,
    planilha: 0,
    apresentacao: 0,
    pdf: 0,
    imagem: 0,
    video: 0,
    audio: 0,
    texto: 0,
    outro: 0,
  }
  for (const r of df.rows) {
    byType[classifyMime(r.mime_type)]++
  }
  // also from live list
  for (const f of files) {
    byType[classifyMime(f.mimeType)]++
  }

  const sampleNames = [
    ...files.slice(0, 40).map((f) => f.name),
    ...df.rows.slice(0, 40).map((r) => r.name),
  ].slice(0, 50)

  const excerpts = [
    ...(report.textSamples || []).map(
      (r) => `- ${r.path || r.name}: ${r.excerpt}`,
    ),
    ...df.rows
      .filter((r) => r.excerpt)
      .slice(0, 20)
      .map(
        (r) =>
          `- ${r.path || r.name}: ${String(r.excerpt).replace(/\s+/g, " ").slice(0, 220)}`,
      ),
  ].slice(0, 40)

  // Top folders / path roots from live list
  const rootBuckets = {}
  for (const f of files) {
    const root = (f.path || f.name || "").split(" / ")[0] || "?"
    rootBuckets[root] = (rootBuckets[root] || 0) + 1
  }
  const topRoots = Object.entries(rootBuckets)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)

  const inventory = {
    org: org.name,
    email: report.email,
    filesListed: report.filesListed || df.rows.length,
    dbIndexed: df.rows.length,
    clients: clients.rows.length,
    projects: projects.rows.length,
    folders: byType.pasta,
    byType,
    sampleNames,
    topRoots,
    textExtracted: report.textExtracted,
    errors: report.errors,
  }

  const tasks = heuristicTasks(inventory)

  const contextForAi = JSON.stringify(
    {
      inventory,
      excerpts,
      heuristicTaskCount: tasks.length,
    },
    null,
    2,
  ).slice(0, 14000)

  console.log("Calling CEO LLM (Groq)…")
  const ai = await groqCEO(contextForAi)

  let md = `# Missão CEO — Drive TACOCLIP\n\n`
  md += `**Persona:** Agente CEO · Pós-doutorado em Jornalismo · Pós-doutorado em Publicidade, Propaganda e Marketing  \n`
  md += `**Data:** ${report.ts}  \n`
  md += `**Org:** ${org.name} (\`${org.id}\`)  \n`
  md += `**Drive:** ${report.email || "não conectado"} · listados ${report.filesListed} · indexados DB ${df.rows.length} · textos ${report.textExtracted}\n\n`

  md += `## Status da execução\n\n`
  md += `| Item | Valor |\n|------|-------|\n`
  md += `| Conta Google | ${report.email || "—"} |\n`
  md += `| Arquivos listados (API) | ${report.filesListed} |\n`
  md += `| Upserts DB | ${report.upserted} |\n`
  md += `| Textos extraídos | ${report.textExtracted} |\n`
  md += `| Clientes CRM | ${clients.rows.length} |\n`
  md += `| Projetos CRM | ${projects.rows.length} |\n`
  md += `| Erros | ${report.errors.length ? report.errors.join(" · ") : "nenhum"} |\n\n`

  md += `## Inventário por tipo\n\n`
  md += `| Tipo | Qtd (aprox.) |\n|------|-------------|\n`
  for (const [k, v] of Object.entries(byType)) {
    if (v) md += `| ${k} | ${v} |\n`
  }
  md += `\n### Amostra de arquivos\n\n`
  for (const n of sampleNames.slice(0, 30)) md += `- ${n}\n`

  md += `\n## Backlog operacional (CEO heurístico + expertise)\n\n`
  md += `| # | Área | Prio | Tarefa | Por quê | Como |\n|---|------|------|--------|---------|------|\n`
  tasks.forEach((t, i) => {
    md += `| T${String(i + 1).padStart(2, "0")} | ${t.area} | ${t.prio} | ${t.title} | ${t.why} | ${t.how} |\n`
  })

  if (ai) {
    md += `\n---\n\n## Análise CEO (LLM — Jornalismo + PP/Marketing)\n\n${ai}\n`
  } else {
    md += `\n---\n\n## Análise LLM\n\n_Groq indisponível — backlog heurístico acima permanece válido._\n`
  }

  md += `\n## Próximos 3 movimentos (ordem de execução)\n\n`
  md += `1. **P0 Segurança + estrutura** — pastas padrão + allowlist TACO  \n`
  md += `2. **P0 Clipping/brief indexado** — texto em drive_files + clientes no CRM  \n`
  md += `3. **P1 Calendário + campanhas** — gates de aprovação publicitária + KPIs  \n`

  md += `\n---\n*Gerado por scripts/ceo-drive-mission.cjs — tokens nunca impressos.*\n`

  fs.writeFileSync(OUT, md, "utf8")
  console.log("WROTE", OUT)

  // log activity best-effort
  try {
    await client.query(
      `INSERT INTO activity_log (id, organization_id, actor_user_id, entity_type, entity_id, action, summary, meta, created_at)
       VALUES ($1,$2,NULL,'organization',$2,'updated',$3,$4::jsonb,NOW())`,
      [
        crypto.randomUUID(),
        org.id,
        `CEO mission Drive: ${report.filesListed} files · ${tasks.length} tasks`,
        JSON.stringify({ phase: "CEO", report }),
      ],
    )
  } catch {
    /* optional */
  }

  await client.end()
  console.log("DONE tasks=", tasks.length)
}

main().catch((e) => {
  console.error("FATAL", e)
  process.exit(1)
})
