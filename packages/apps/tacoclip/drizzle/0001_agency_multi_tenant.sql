-- Épico A: multi-tenant + CRM da agência (não destrutivo)
-- Aplicar no Neon: psql $DATABASE_URL -f drizzle/0001_agency_multi_tenant.sql
-- ou via console SQL do Neon.

CREATE TABLE IF NOT EXISTS organizations (
  id text PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS memberships (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member',
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS memberships_org_user_idx ON memberships(organization_id, user_id);
CREATE INDEX IF NOT EXISTS memberships_user_idx ON memberships(user_id);

CREATE TABLE IF NOT EXISTS agency_clients (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  email text,
  phone text,
  company text,
  website text,
  notes text,
  status text NOT NULL DEFAULT 'active',
  drive_folder_id text,
  created_by text REFERENCES "user"(id),
  updated_by text REFERENCES "user"(id),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  deleted_at timestamp
);
CREATE UNIQUE INDEX IF NOT EXISTS agency_clients_org_slug_idx ON agency_clients(organization_id, slug);
CREATE INDEX IF NOT EXISTS agency_clients_org_status_idx ON agency_clients(organization_id, status);

CREATE TABLE IF NOT EXISTS stages (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  color text NOT NULL DEFAULT '#FF9900',
  position integer NOT NULL DEFAULT 0,
  is_done boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS stages_org_pos_idx ON stages(organization_id, position);

CREATE TABLE IF NOT EXISTS agency_projects (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id text NOT NULL REFERENCES agency_clients(id) ON DELETE CASCADE,
  stage_id text NOT NULL REFERENCES stages(id),
  name text NOT NULL,
  description text,
  priority text NOT NULL DEFAULT 'medium',
  position integer NOT NULL DEFAULT 0,
  due_date timestamp,
  drive_folder_id text,
  created_by text REFERENCES "user"(id),
  updated_by text REFERENCES "user"(id),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  deleted_at timestamp
);
CREATE INDEX IF NOT EXISTS agency_projects_org_stage_idx ON agency_projects(organization_id, stage_id, position);
CREATE INDEX IF NOT EXISTS agency_projects_client_idx ON agency_projects(client_id);

CREATE TABLE IF NOT EXISTS activity_log (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_user_id text REFERENCES "user"(id),
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  action text NOT NULL,
  summary text NOT NULL,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activity_org_created_idx ON activity_log(organization_id, created_at);
CREATE INDEX IF NOT EXISTS activity_entity_idx ON activity_log(entity_type, entity_id);

CREATE TABLE IF NOT EXISTS google_accounts (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  email text,
  encrypted_refresh_token text,
  access_token text,
  expires_at timestamp,
  scopes text,
  root_folder_id text,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS google_accounts_org_idx ON google_accounts(organization_id);
