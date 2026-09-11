-- Pipeline de leads (A+B+C+D)
CREATE TABLE IF NOT EXISTS agency_leads (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  title text,
  company text NOT NULL,
  industry text,
  email text,
  phone text,
  linkedin_url text,
  website text,
  company_size text,
  status text NOT NULL DEFAULT 'raw',
  verification_score integer,
  semantic_score integer,
  final_score integer,
  reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
  enriched boolean NOT NULL DEFAULT false,
  source text,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by text REFERENCES "user"(id),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS agency_leads_org_status_idx ON agency_leads(organization_id, status);
CREATE INDEX IF NOT EXISTS agency_leads_org_score_idx ON agency_leads(organization_id, final_score);
