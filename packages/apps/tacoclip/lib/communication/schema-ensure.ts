import { sql } from "drizzle-orm"
import { db } from "@/lib/db"

let ensured: Promise<void> | null = null

const COMMUNICATION_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS press_contacts (
  id text PRIMARY KEY,
  organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  media_outlet text NOT NULL,
  job_title text,
  medium_type text NOT NULL DEFAULT 'web',
  location text,
  is_private boolean NOT NULL DEFAULT true,
  tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text,
  created_by text REFERENCES "user"(id),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE press_contacts ADD COLUMN IF NOT EXISTS organization_id text REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE press_contacts ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE press_contacts ADD COLUMN IF NOT EXISTS media_outlet text;
ALTER TABLE press_contacts ADD COLUMN IF NOT EXISTS job_title text;
ALTER TABLE press_contacts ADD COLUMN IF NOT EXISTS medium_type text NOT NULL DEFAULT 'web';
ALTER TABLE press_contacts ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE press_contacts ADD COLUMN IF NOT EXISTS tags jsonb NOT NULL DEFAULT '[]'::jsonb;
CREATE INDEX IF NOT EXISTS press_contacts_org_outlet_idx ON press_contacts(organization_id, media_outlet);
CREATE INDEX IF NOT EXISTS press_contacts_org_medium_idx ON press_contacts(organization_id, medium_type);
CREATE INDEX IF NOT EXISTS press_contacts_email_idx ON press_contacts(email);

CREATE TABLE IF NOT EXISTS press_lists (
  id text PRIMARY KEY,
  organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  created_by text REFERENCES "user"(id),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE press_lists ADD COLUMN IF NOT EXISTS organization_id text REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE press_lists ADD COLUMN IF NOT EXISTS description text;
CREATE INDEX IF NOT EXISTS press_lists_org_idx ON press_lists(organization_id);

CREATE TABLE IF NOT EXISTS press_list_contacts (
  list_id text,
  contact_id text,
  created_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE press_list_contacts ADD COLUMN IF NOT EXISTS list_id text;
ALTER TABLE press_list_contacts ADD COLUMN IF NOT EXISTS contact_id text;
CREATE UNIQUE INDEX IF NOT EXISTS press_list_contacts_unique_idx ON press_list_contacts(list_id, contact_id);
CREATE INDEX IF NOT EXISTS press_list_contacts_contact_idx ON press_list_contacts(contact_id);

CREATE TABLE IF NOT EXISTS campaigns (
  id text PRIMARY KEY,
  organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
  title text NOT NULL,
  subject text NOT NULL,
  html_body text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  scheduled_at timestamp,
  sent_at timestamp,
  created_by text REFERENCES "user"(id),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS organization_id text REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'draft';
CREATE INDEX IF NOT EXISTS campaigns_org_status_idx ON campaigns(organization_id, status);
CREATE INDEX IF NOT EXISTS campaigns_org_created_idx ON campaigns(organization_id, created_at);

CREATE TABLE IF NOT EXISTS dispatch_logs (
  id text PRIMARY KEY,
  organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
  campaign_id text,
  contact_id text REFERENCES press_contacts(id) ON DELETE SET NULL,
  recipient_email text,
  status text NOT NULL DEFAULT 'queued',
  delivered_at timestamp,
  opened_at timestamp,
  clicked_at timestamp,
  bounced_at timestamp,
  error text,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE dispatch_logs ADD COLUMN IF NOT EXISTS organization_id text REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE dispatch_logs ADD COLUMN IF NOT EXISTS campaign_id text;
ALTER TABLE dispatch_logs ADD COLUMN IF NOT EXISTS recipient_email text;
ALTER TABLE dispatch_logs ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'queued';
CREATE INDEX IF NOT EXISTS dispatch_logs_org_campaign_idx ON dispatch_logs(organization_id, campaign_id);
CREATE INDEX IF NOT EXISTS dispatch_logs_status_idx ON dispatch_logs(status);

CREATE TABLE IF NOT EXISTS clipping_monitors (
  id text PRIMARY KEY,
  organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  boolean_query text NOT NULL,
  notify_email boolean NOT NULL DEFAULT true,
  notify_whatsapp boolean NOT NULL DEFAULT false,
  whatsapp_number text,
  status text NOT NULL DEFAULT 'active',
  created_by text REFERENCES "user"(id),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE clipping_monitors ADD COLUMN IF NOT EXISTS organization_id text REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE clipping_monitors ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';
CREATE INDEX IF NOT EXISTS clipping_monitors_org_status_idx ON clipping_monitors(organization_id, status);

CREATE TABLE IF NOT EXISTS clipping_items (
  id text PRIMARY KEY,
  organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
  monitor_id text,
  article_id integer REFERENCES articles(id) ON DELETE SET NULL,
  title text NOT NULL,
  content text,
  url text,
  media_outlet text NOT NULL,
  medium_type text NOT NULL DEFAULT 'web',
  sentiment text NOT NULL DEFAULT 'neutral',
  sentiment_score real NOT NULL DEFAULT 0,
  ave_value_brl real NOT NULL DEFAULT 0,
  editorial_quality integer NOT NULL DEFAULT 0,
  quality_reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
  published_at timestamp,
  created_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE clipping_items ADD COLUMN IF NOT EXISTS organization_id text REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE clipping_items ADD COLUMN IF NOT EXISTS monitor_id text;
ALTER TABLE clipping_items ADD COLUMN IF NOT EXISTS url text;
ALTER TABLE clipping_items ADD COLUMN IF NOT EXISTS sentiment text NOT NULL DEFAULT 'neutral';
ALTER TABLE clipping_items ADD COLUMN IF NOT EXISTS published_at timestamp;
CREATE UNIQUE INDEX IF NOT EXISTS clipping_items_org_monitor_url_idx ON clipping_items(organization_id, monitor_id, url);
CREATE INDEX IF NOT EXISTS clipping_items_org_published_idx ON clipping_items(organization_id, published_at);
CREATE INDEX IF NOT EXISTS clipping_items_org_sentiment_idx ON clipping_items(organization_id, sentiment);

CREATE TABLE IF NOT EXISTS communication_reports (
  id text PRIMARY KEY,
  organization_id text REFERENCES organizations(id) ON DELETE CASCADE,
  title text NOT NULL,
  pdf_url text,
  drive_file_id text,
  start_date timestamp,
  end_date timestamp,
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by text REFERENCES "user"(id),
  created_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE communication_reports ADD COLUMN IF NOT EXISTS organization_id text REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE communication_reports ADD COLUMN IF NOT EXISTS start_date timestamp;
ALTER TABLE communication_reports ADD COLUMN IF NOT EXISTS end_date timestamp;
CREATE INDEX IF NOT EXISTS communication_reports_org_period_idx ON communication_reports(organization_id, start_date, end_date);
`

export async function ensureCommunicationSchema() {
  ensured ??= db
    .execute(sql.raw(COMMUNICATION_SCHEMA_SQL))
    .then(() => undefined)
    .catch((error) => {
      ensured = null
      throw error
    })
  return ensured
}
