/**
 * CEO P0: seed agency_clients + agency_projects from Drive folders.
 * node scripts/ceo-seed-crm.cjs
 */
const fs = require("fs")
const path = require("path")
const crypto = require("crypto")
const { Client } = require("pg")

const ROOT = path.join(__dirname, "..")

function loadEnv() {
  for (const line of fs.readFileSync(path.join(ROOT, ".env.local"), "utf8").split(/\r?\n/)) {
    const t = line.trim()
    if (!t || t.startsWith("#")) continue
    const i = t.indexOf("=")
    if (i < 0) continue
    const k = t.slice(0, i).trim()
    let v = t.slice(i + 1).trim()
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    )
      v = v.slice(1, -1)
    if (!process.env[k]) process.env[k] = v
  }
}

function dec(s) {
  if (!s) return null
  const p = s.split(".")
  if (p.length !== 4 || p[0] !== "v1") return s
  const secret =
    process.env.DRIVE_TOKEN_SECRET ||
    process.env.BETTER_AUTH_SECRET ||
    "tacoclip-dev-insecure"
  const key = crypto.createHash("sha256").update(secret).digest()
  const iv = Buffer.from(p[1], "base64url")
  const tag = Buffer.from(p[2], "base64url")
  const data = Buffer.from(p[3], "base64url")
  const d = crypto.createDecipheriv("aes-256-gcm", key, iv)
  d.setAuthTag(tag)
  return Buffer.concat([d.update(data), d.final()]).toString("utf8")
}

function slugify(s) {
  return (
    String(s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "cliente"
  )
}

async function listFolders(access) {
  const out = []
  let pageToken
  for (let i = 0; i < 100; i++) {
    const params = new URLSearchParams({
      pageSize: "100",
      fields: "nextPageToken,files(id,name,mimeType,parents,webViewLink)",
      q: "trashed=false and mimeType='application/vnd.google-apps.folder'",
      spaces: "drive",
      corpora: "user",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    })
    if (pageToken) params.set("pageToken", pageToken)
    const j = await (
      await fetch(`https://www.googleapis.com/drive/v3/files?${params}`, {
        headers: { Authorization: `Bearer ${access}` },
      })
    ).json()
    if (j.error) throw new Error(JSON.stringify(j.error).slice(0, 300))
    out.push(...(j.files || []))
    pageToken = j.nextPageToken
    if (!pageToken) break
  }
  return out
}

const SEED = [
  { name: "Mandinga Preta", match: /mandinga/i },
  { name: "Encontros Brincantes", match: /encontros\s*brincantes|brincantes/i },
  { name: "Fanfarra / Fanfarraia", match: /fanfarra/i },
  { name: "Rede Conecta Saberes", match: /conecta\s*saberes|rede\s*conecta/i },
  { name: "Bugio Casa de Cultura", match: /bugio/i },
  { name: "Lu Toledo", match: /lu\s*toledo/i },
  { name: "Conecta Drinks", match: /conecta\s*drinks/i },
  { name: "Funarte", match: /funarte/i },
]

async function main() {
  loadEnv()
  const c = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  })
  await c.connect()

  const org = (
    await c.query(
      `select id from organizations order by created_at asc limit 1`,
    )
  ).rows[0]
  const user = (await c.query(`select id from "user" limit 1`)).rows[0]
  const ga = (
    await c.query(
      `select * from google_accounts where organization_id=$1 limit 1`,
      [org.id],
    )
  ).rows[0]
  if (!ga) throw new Error("Google Drive não conectado")

  const ref = dec(ga.encrypted_refresh_token)
  const body = new URLSearchParams({
    refresh_token: ref,
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    grant_type: "refresh_token",
  })
  const tok = await (
    await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    })
  ).json()
  if (!tok.access_token) throw new Error("refresh fail")

  const folders = await listFolders(tok.access_token)
  const byId = new Map(folders.map((f) => [f.id, f]))
  const pathCache = new Map()
  function pathOf(f) {
    if (pathCache.has(f.id)) return pathCache.get(f.id)
    const pid = f.parents && f.parents[0]
    if (!pid || !byId.has(pid)) {
      pathCache.set(f.id, f.name)
      return f.name
    }
    const s = `${pathOf(byId.get(pid))} / ${f.name}`
    pathCache.set(f.id, s)
    return s
  }

  // Folders under Clientes/*
  const fromTree = []
  for (const f of folders) {
    const p = pathOf(f)
    const parts = p.split(" / ").map((x) => x.trim())
    const ci = parts.findIndex((x) => /^(clientes|clients)$/i.test(x))
    if (ci >= 0 && parts[ci + 1] && parts.length === ci + 2) {
      fromTree.push({ id: f.id, name: parts[ci + 1], path: p })
    }
  }

  // Seed known brands
  const targets = new Map()
  for (const t of fromTree) {
    targets.set(t.name.toLowerCase(), t)
  }
  for (const s of SEED) {
    const hit = folders.find((f) => s.match.test(f.name))
    const key = s.name.toLowerCase()
    if (!targets.has(key)) {
      targets.set(key, {
        id: hit ? hit.id : null,
        name: s.name,
        path: hit ? pathOf(hit) : null,
      })
    } else if (!targets.get(key).id && hit) {
      targets.set(key, { id: hit.id, name: s.name, path: pathOf(hit) })
    }
  }

  const created = []
  const linked = []
  const projects = []

  // Ensure pipeline stages
  let stageRows = (
    await c.query(
      `select id, name, position from stages where organization_id=$1 order by position asc`,
      [org.id],
    )
  ).rows
  if (!stageRows.length) {
    const DEFAULT_STAGES = [
      { name: "Briefing", color: "#6366f1", position: 0, isDone: false },
      { name: "Em produção", color: "#FF9900", position: 1, isDone: false },
      { name: "Revisão", color: "#eab308", position: 2, isDone: false },
      { name: "Aprovação", color: "#22c55e", position: 3, isDone: false },
      {
        name: "Publicado / Entregue",
        color: "#64748b",
        position: 4,
        isDone: true,
      },
    ]
    for (const s of DEFAULT_STAGES) {
      await c.query(
        `insert into stages (id, organization_id, name, color, position, is_done, created_at)
         values ($1,$2,$3,$4,$5,$6,now())`,
        [
          crypto.randomUUID(),
          org.id,
          s.name,
          s.color,
          s.position,
          s.isDone,
        ],
      )
    }
    stageRows = (
      await c.query(
        `select id, name, position from stages where organization_id=$1 order by position asc`,
        [org.id],
      )
    ).rows
  }
  const defaultStageId = stageRows[0].id
  const prodStageId =
    stageRows.find((s) => /produ/i.test(s.name))?.id || defaultStageId

  for (const t of targets.values()) {
    const name = t.name.slice(0, 120)
    let row = (
      await c.query(
        `select id, drive_folder_id from agency_clients
         where organization_id=$1 and deleted_at is null and lower(name)=lower($2) limit 1`,
        [org.id, name],
      )
    ).rows[0]

    if (!row) {
      const frag = name.toLowerCase().split(/\s+/)[0]
      row = (
        await c.query(
          `select id, drive_folder_id from agency_clients
           where organization_id=$1 and deleted_at is null
             and lower(name) like $2 limit 1`,
          [org.id, `%${frag}%`],
        )
      ).rows[0]
    }

    if (row) {
      if (t.id && !row.drive_folder_id) {
        await c.query(
          `update agency_clients set drive_folder_id=$1, updated_at=now() where id=$2`,
          [t.id, row.id],
        )
        linked.push(`${name} → drive`)
      } else {
        linked.push(`${name} (já existia)`)
      }
    } else {
      let slug = slugify(name)
      for (let i = 0; i < 30; i++) {
        const s = i === 0 ? slug : `${slug}-${i}`
        const hit = (
          await c.query(
            `select id from agency_clients where organization_id=$1 and slug=$2`,
            [org.id, s],
          )
        ).rows[0]
        if (!hit) {
          slug = s
          break
        }
      }
      const id = crypto.randomUUID()
      await c.query(
        `insert into agency_clients
          (id, organization_id, name, slug, drive_folder_id, created_by, created_at, updated_at)
         values ($1,$2,$3,$4,$5,$6,now(),now())`,
        [id, org.id, name, slug, t.id, user?.id || null],
      )
      created.push(name)
      row = { id }
    }

    // Project 2026
    const pname = `${name} — 2026`.slice(0, 120)
    const pexist = (
      await c.query(
        `select id from agency_projects
         where organization_id=$1 and client_id=$2 and lower(name)=lower($3) limit 1`,
        [org.id, row.id, pname],
      )
    ).rows[0]
    if (!pexist) {
      const pid = crypto.randomUUID()
      await c.query(
        `insert into agency_projects
          (id, organization_id, client_id, stage_id, name, description, priority, position, drive_folder_id, created_by, created_at, updated_at)
         values ($1,$2,$3,$4,$5,$6,'high',0,$7,$8,now(),now())`,
        [
          pid,
          org.id,
          row.id,
          prodStageId,
          pname,
          "Projeto seeded pelo Agente CEO a partir do Google Drive",
          t.id,
          user?.id || null,
        ],
      )
      projects.push(pname)
    }
  }

  const list = (
    await c.query(
      `select c.name, c.drive_folder_id is not null as has_drive,
              (select count(*)::int from agency_projects p where p.client_id=c.id) as projects
       from agency_clients c
       where c.organization_id=$1 and c.deleted_at is null
       order by c.name`,
      [org.id],
    )
  ).rows

  const summary = {
    ok: true,
    foldersScanned: folders.length,
    created,
    linked,
    projects,
    clientsTotal: list.length,
    projectsTotal: list.reduce((a, r) => a + r.projects, 0),
    list,
  }
  console.log(JSON.stringify(summary, null, 2))
  fs.writeFileSync(
    path.join(ROOT, "CEO-CRM-SEED.json"),
    JSON.stringify(summary, null, 2),
  )
  await c.end()
}

main().catch((e) => {
  console.error("FATAL", e.message || e)
  process.exit(1)
})
