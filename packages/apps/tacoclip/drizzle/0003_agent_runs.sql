-- Épico +43%: auditoria de ciclos de agentes de inteligência
CREATE TABLE IF NOT EXISTS agent_runs (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_user_id text REFERENCES "user"(id),
  cycle_type text NOT NULL DEFAULT 'intelligence',
  ok boolean NOT NULL DEFAULT true,
  summary text NOT NULL,
  stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  phases jsonb NOT NULL DEFAULT '[]'::jsonb,
  duration_ms integer NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS agent_runs_org_created_idx ON agent_runs(organization_id, created_at);
