-- 0008 — TACO OS (Sistema Operacional da Agência)
-- ADITIVA e idempotente (IF NOT EXISTS). Nenhuma tabela existente é alterada de forma destrutiva.
-- Implementa a especificação TACO OS: Tarefas, Calendário Editorial, Produção (Design/Audiovisual),
-- Releases (Imprensa) e Páginas do Site. Reaproveita organizations, agency_clients,
-- agency_projects, press_contacts e user já existentes.
-- Execução: manualmente no Neon OU via POST /api/admin/taco-os?migrate=1
-- Rollback: ver bloco ROLLBACK no final (comentado).

-- ════════════════════════════════════════════════════════════════════════════
-- BANCO 2 — TAREFAS  (a keystone: alimenta Home, Dashboard e Produção)
-- ════════════════════════════════════════════════════════════════════════════
-- area:     comunicacao | design | audiovisual | site | redes | imprensa | evento | producao | admin
-- status:   backlog | doing | review | approval | done | blocked
-- priority: low | medium | high | urgent
CREATE TABLE IF NOT EXISTS taco_tasks (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name text NOT NULL,
    project_id text REFERENCES agency_projects(id) ON DELETE SET NULL,
    client_id text REFERENCES agency_clients(id) ON DELETE SET NULL,
    area text NOT NULL DEFAULT 'comunicacao',
    status text NOT NULL DEFAULT 'backlog',
    priority text NOT NULL DEFAULT 'medium',
    -- Responsável: FK opcional para usuários com login + nome livre para
    -- colaboradores sem conta (o sistema limita contas, a equipe não).
    assignee_user_id text REFERENCES "user"(id) ON DELETE SET NULL,
    assignee_name text,
    due_date timestamp,
    started_at timestamp,
    completed_at timestamp,
    -- NOTA DE ENGENHARIA — "Semana" e "Mês" da especificação NÃO são colunas.
    -- Na especificação Notion elas existem porque o Notion precisa de campo
    -- para agrupar. Em SQL são desnecessárias e perigosas: seriam um segundo
    -- lugar onde a mesma verdade pode divergir de due_date.
    -- "Hoje", "Esta semana", "Atrasadas" e "Este mês" são predicados de
    -- INTERVALO sobre due_date, atendidos pelo índice (org, status, due_date).
    -- Para agrupamento por período existe a VIEW taco_tasks_periodo no final.
    notes text,
    checklist jsonb NOT NULL DEFAULT '[]'::jsonb,
    tags jsonb NOT NULL DEFAULT '[]'::jsonb,
    position integer NOT NULL DEFAULT 0,
    created_by text REFERENCES "user"(id),
    updated_by text REFERENCES "user"(id),
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now(),
    deleted_at timestamp
  );

-- Índices desenhados para as consultas exatas do Dashboard/Home da especificação
CREATE INDEX IF NOT EXISTS taco_tasks_org_status_due_idx ON taco_tasks (organization_id, status, due_date);
CREATE INDEX IF NOT EXISTS taco_tasks_org_area_status_idx ON taco_tasks (organization_id, area, status);
CREATE INDEX IF NOT EXISTS taco_tasks_project_idx ON taco_tasks (project_id);
CREATE INDEX IF NOT EXISTS taco_tasks_client_idx ON taco_tasks (client_id);
CREATE INDEX IF NOT EXISTS taco_tasks_assignee_idx ON taco_tasks (organization_id, assignee_user_id, status);

-- ════════════════════════════════════════════════════════════════════════════
-- BANCO 3 — CALENDÁRIO EDITORIAL
-- Uma só tabela serve DUAS telas da especificação:
--   · Planejamento → Calendário Editorial  (visão calendário)
--   · Redes Sociais → Pipeline             (visão kanban)
-- Fiel ao princípio "7 bancos, o resto são visualizações".
-- ════════════════════════════════════════════════════════════════════════════
-- channel: instagram | facebook | youtube | tiktok | linkedin | site | blog | newsletter | whatsapp
-- stage:   ideia | escrita | design | audiovisual | aprovacao | agendamento | publicado
CREATE TABLE IF NOT EXISTS taco_editorial (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    client_id text REFERENCES agency_clients(id) ON DELETE SET NULL,
    project_id text REFERENCES agency_projects(id) ON DELETE SET NULL,
    title text NOT NULL,
    channel text NOT NULL DEFAULT 'instagram',
    format text,
    stage text NOT NULL DEFAULT 'ideia',
    copy_text text,
    hashtags jsonb NOT NULL DEFAULT '[]'::jsonb,
    asset_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
    drive_file_id text,
    scheduled_at timestamp,
    published_at timestamp,
    published_url text,
    assignee_user_id text REFERENCES "user"(id) ON DELETE SET NULL,
    assignee_name text,
    approved_by text REFERENCES "user"(id) ON DELETE SET NULL,
    approved_at timestamp,
    position integer NOT NULL DEFAULT 0,
    notes text,
    created_by text REFERENCES "user"(id),
    updated_by text REFERENCES "user"(id),
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now(),
    deleted_at timestamp
  );

CREATE INDEX IF NOT EXISTS taco_editorial_org_sched_idx ON taco_editorial (organization_id, scheduled_at);
CREATE INDEX IF NOT EXISTS taco_editorial_org_stage_pos_idx ON taco_editorial (organization_id, stage, position);
CREATE INDEX IF NOT EXISTS taco_editorial_client_idx ON taco_editorial (client_id);
CREATE INDEX IF NOT EXISTS taco_editorial_channel_idx ON taco_editorial (organization_id, channel);

-- ════════════════════════════════════════════════════════════════════════════
-- BANCOS 5 e 6 — PRODUÇÃO (Design + Audiovisual)
-- DESVIO DELIBERADO DA ESPECIFICAÇÃO — sujeito à sua aprovação:
-- a especificação lista Design (banco 5) e Audiovisual (banco 6) separados,
-- mas os dois têm forma idêntica (Projeto, Peça, Responsável, Prazo, Status).
-- Unifico em UMA tabela com discriminador `kind` e exponho DUAS visões.
-- Isso é mais fiel ao princípio central da própria especificação
-- ("evita duplicação, o mesmo dado em formatos diferentes").
-- Se preferir duas tabelas físicas, é trivial dividir — basta pedir.
-- ════════════════════════════════════════════════════════════════════════════
-- kind:   design | audiovisual
-- status: briefing | producao | revisao | aprovacao | entregue
CREATE TABLE IF NOT EXISTS taco_production (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    kind text NOT NULL DEFAULT 'design',
    client_id text REFERENCES agency_clients(id) ON DELETE SET NULL,
    project_id text REFERENCES agency_projects(id) ON DELETE SET NULL,
    task_id text REFERENCES taco_tasks(id) ON DELETE SET NULL,
    piece_name text NOT NULL,
    piece_type text,
    spec text,
    status text NOT NULL DEFAULT 'briefing',
    assignee_user_id text REFERENCES "user"(id) ON DELETE SET NULL,
    assignee_name text,
    due_date timestamp,
    delivered_at timestamp,
    duration_seconds integer,
    asset_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
    drive_file_id text,
    revision_count integer NOT NULL DEFAULT 0,
    notes text,
    position integer NOT NULL DEFAULT 0,
    created_by text REFERENCES "user"(id),
    updated_by text REFERENCES "user"(id),
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now(),
    deleted_at timestamp
  );

CREATE INDEX IF NOT EXISTS taco_production_org_kind_status_idx ON taco_production (organization_id, kind, status);
CREATE INDEX IF NOT EXISTS taco_production_org_due_idx ON taco_production (organization_id, due_date);
CREATE INDEX IF NOT EXISTS taco_production_project_idx ON taco_production (project_id);
CREATE INDEX IF NOT EXISTS taco_production_task_idx ON taco_production (task_id);

-- ════════════════════════════════════════════════════════════════════════════
-- BANCO 4 — RELEASES / IMPRENSA
-- Cobre os quatro artefatos da especificação: releases, avisos de pauta,
-- entrevistas e notas. O disparo em si continua na tabela `campaigns`
-- (infra de e-mail já existente) — aqui fica o artefato editorial.
-- ════════════════════════════════════════════════════════════════════════════
-- kind:   release | aviso_de_pauta | entrevista | nota | artigo
-- status: ideia | escrevendo | revisao | aprovacao | aprovado | disparado | publicado | arquivado
CREATE TABLE IF NOT EXISTS taco_releases (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    client_id text REFERENCES agency_clients(id) ON DELETE SET NULL,
    project_id text REFERENCES agency_projects(id) ON DELETE SET NULL,
    kind text NOT NULL DEFAULT 'release',
    title text NOT NULL,
    slug text,
    status text NOT NULL DEFAULT 'ideia',
    lead_paragraph text,
    body_text text,
    key_messages jsonb NOT NULL DEFAULT '[]'::jsonb,
    spokespersons jsonb NOT NULL DEFAULT '[]'::jsonb,
    embargo_until timestamp,
    dispatch_at timestamp,
    dispatched_at timestamp,
    followup_at timestamp,
    followup_done_at timestamp,
    campaign_id text REFERENCES campaigns(id) ON DELETE SET NULL,
    press_list_id text REFERENCES press_lists(id) ON DELETE SET NULL,
    drive_file_id text,
    author_user_id text REFERENCES "user"(id) ON DELETE SET NULL,
    author_name text,
    approved_by text REFERENCES "user"(id) ON DELETE SET NULL,
    approved_at timestamp,
    notes text,
    created_by text REFERENCES "user"(id),
    updated_by text REFERENCES "user"(id),
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now(),
    deleted_at timestamp
  );

CREATE INDEX IF NOT EXISTS taco_releases_org_status_idx ON taco_releases (organization_id, status);
CREATE INDEX IF NOT EXISTS taco_releases_org_dispatch_idx ON taco_releases (organization_id, dispatch_at);
CREATE INDEX IF NOT EXISTS taco_releases_org_followup_idx ON taco_releases (organization_id, followup_at);
CREATE INDEX IF NOT EXISTS taco_releases_client_idx ON taco_releases (client_id);
CREATE INDEX IF NOT EXISTS taco_releases_kind_idx ON taco_releases (organization_id, kind);

-- ════════════════════════════════════════════════════════════════════════════
-- MÓDULO SITE — Página | Texto | Revisão | Publicado
-- ════════════════════════════════════════════════════════════════════════════
-- status: rascunho | texto | revisao | aprovado | publicado
CREATE TABLE IF NOT EXISTS taco_site_pages (
    id text PRIMARY KEY,
    organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    client_id text REFERENCES agency_clients(id) ON DELETE SET NULL,
    project_id text REFERENCES agency_projects(id) ON DELETE SET NULL,
    page_name text NOT NULL,
    path text,
    status text NOT NULL DEFAULT 'rascunho',
    body_text text,
    seo_title text,
    seo_description text,
    reviewed_by text REFERENCES "user"(id) ON DELETE SET NULL,
    reviewed_at timestamp,
    published_at timestamp,
    published_url text,
    assignee_user_id text REFERENCES "user"(id) ON DELETE SET NULL,
    assignee_name text,
    position integer NOT NULL DEFAULT 0,
    notes text,
    created_by text REFERENCES "user"(id),
    updated_by text REFERENCES "user"(id),
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now(),
    deleted_at timestamp
  );

CREATE INDEX IF NOT EXISTS taco_site_pages_org_status_idx ON taco_site_pages (organization_id, status, position);
CREATE INDEX IF NOT EXISTS taco_site_pages_project_idx ON taco_site_pages (project_id);

-- ════════════════════════════════════════════════════════════════════════════
-- ALTERAÇÕES ADITIVAS EM TABELAS EXISTENTES (nenhum dado é perdido)
-- ════════════════════════════════════════════════════════════════════════════

-- BANCO 7 — CONTATOS: as 7 categorias da especificação, sobre o CRM que já existe.
-- category: jornalista | influenciador | patrocinador | parceiro | fornecedor | artista | producao
ALTER TABLE press_contacts ADD COLUMN IF NOT EXISTS contact_category text NOT NULL DEFAULT 'jornalista';
CREATE INDEX IF NOT EXISTS press_contacts_org_category_idx ON press_contacts (organization_id, contact_category);

-- BANCO 1 — PROJETOS: campos "Início" e "Responsável" que faltavam na especificação.
ALTER TABLE agency_projects ADD COLUMN IF NOT EXISTS start_date timestamp;
ALTER TABLE agency_projects ADD COLUMN IF NOT EXISTS owner_user_id text REFERENCES "user"(id) ON DELETE SET NULL;
ALTER TABLE agency_projects ADD COLUMN IF NOT EXISTS owner_name text;

-- ── Owned vs Earned (achado N3 da auditoria) ────────────────────────────────
-- Impede que o canal do próprio cliente infle clipping e valoração.
-- media_ownership: earned | owned | shared | paid
ALTER TABLE clipping_items ADD COLUMN IF NOT EXISTS media_ownership text NOT NULL DEFAULT 'earned';
CREATE INDEX IF NOT EXISTS clipping_items_ownership_idx ON clipping_items (organization_id, media_ownership);

-- ════════════════════════════════════════════════════════════════════════════
-- VIEW DE PERÍODO — substitui os campos "Semana"/"Mês" da especificação
-- sem criar uma segunda fonte de verdade. Alimenta o Dashboard.
-- ════════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE VIEW taco_tasks_periodo AS
SELECT
    t.id,
    t.organization_id,
    t.name,
    t.project_id,
    t.client_id,
    t.area,
    t.status,
    t.priority,
    t.assignee_user_id,
    t.assignee_name,
    t.due_date,
    t.completed_at,
    EXTRACT(isoyear FROM t.due_date)::integer AS ano_iso,
    EXTRACT(week    FROM t.due_date)::integer AS semana_iso,
    EXTRACT(month   FROM t.due_date)::integer AS mes,
    to_char(t.due_date, 'YYYY-MM')            AS mes_ref,
    (t.due_date::date - CURRENT_DATE)         AS dias_para_prazo,
    (t.status <> 'done' AND t.due_date IS NOT NULL AND t.due_date < now()) AS atrasada
FROM taco_tasks t
WHERE t.deleted_at IS NULL;

-- ════════════════════════════════════════════════════════════════════════════
-- ROLLBACK (ordem reversa) — descomente para reverter
-- ════════════════════════════════════════════════════════════════════════════
-- DROP VIEW IF EXISTS taco_tasks_periodo;
-- ALTER TABLE clipping_items  DROP COLUMN IF EXISTS media_ownership;
-- ALTER TABLE agency_projects DROP COLUMN IF EXISTS owner_name;
-- ALTER TABLE agency_projects DROP COLUMN IF EXISTS owner_user_id;
-- ALTER TABLE agency_projects DROP COLUMN IF EXISTS start_date;
-- ALTER TABLE press_contacts  DROP COLUMN IF EXISTS contact_category;
-- DROP TABLE IF EXISTS taco_site_pages;
-- DROP TABLE IF EXISTS taco_releases;
-- DROP TABLE IF EXISTS taco_production;
-- DROP TABLE IF EXISTS taco_editorial;
-- DROP TABLE IF EXISTS taco_tasks;
