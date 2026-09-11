-- Épico B: índice de arquivos do Google Drive (metadados + texto extraído)
CREATE TABLE IF NOT EXISTS drive_files (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  drive_file_id text NOT NULL,
  name text NOT NULL,
  mime_type text,
  parent_id text,
  path text,
  web_view_link text,
  client_id text REFERENCES agency_clients(id) ON DELETE SET NULL,
  project_id text REFERENCES agency_projects(id) ON DELETE SET NULL,
  extracted_text text,
  size_bytes integer,
  modified_at timestamp,
  synced_at timestamp NOT NULL DEFAULT now(),
  meta jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE UNIQUE INDEX IF NOT EXISTS drive_files_org_file_idx
  ON drive_files(organization_id, drive_file_id);
CREATE INDEX IF NOT EXISTS drive_files_org_client_idx
  ON drive_files(organization_id, client_id);
CREATE INDEX IF NOT EXISTS drive_files_org_mime_idx
  ON drive_files(organization_id, mime_type);
