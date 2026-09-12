import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import {
  SaaSPlatformCategory,
  SaaSPlatformDefinition,
  SaaSPlatformDefinitionSchema,
  ScrapedSkillCandidate,
  ScrapedSkillCandidateSchema,
  ScraperRunReport,
  ScraperRunReportSchema,
} from "./types.js";
import { FirecrawlEngine } from "./engines/firecrawl-engine.js";
import { E2BEngine } from "./engines/e2b-engine.js";
import { sanitizeIdentity, scoreSkill } from "./extreme-skill-scraper.js";

/**
 * 🌍 GLOBAL SAAS PLATFORM REGISTRY
 * Catálogo com mais de 35 plataformas SaaS globais líderes de mercado,
 * categorizadas e modeladas sob contratos tipados.
 */
export const GLOBAL_SAAS_PLATFORMS: SaaSPlatformDefinition[] = [
  // ── CRM & Revenue Ops ───────────────────────────────────────────────
  {
    id: "salesforce",
    name: "Salesforce CRM",
    category: "crm",
    apiDocsUrl: "https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/",
    authTypes: ["oauth2", "bearer"],
    rateLimitRps: 25,
    sdkPackages: ["jsforce", "@salesforce/core"],
    primaryWebhookEvents: ["sobject.created", "sobject.updated", "change_data_capture"],
    keyFeatures: ["SOQL Queries", "Bulk API 2.0", "Composite Requests", "Change Data Capture"],
    usedBy: ["Fortune 500", "Enterprise SaaS", "Global Leaders"],
  },
  {
    id: "hubspot",
    name: "HubSpot CRM",
    category: "crm",
    apiDocsUrl: "https://developers.hubspot.com/docs/api/overview",
    authTypes: ["oauth2", "bearer"],
    rateLimitRps: 10,
    sdkPackages: ["@hubspot/api-client"],
    primaryWebhookEvents: ["contact.creation", "deal.propertyChange", "ticket.creation"],
    keyFeatures: ["CRM Objects v3", "Batch Endpoints", "Custom Properties", "Workflow Webhooks"],
    usedBy: ["Canva", "DoorDash", "Reddit", "Substack"],
  },
  {
    id: "close",
    name: "Close CRM",
    category: "crm",
    apiDocsUrl: "https://developer.close.com/resources/getting-started/",
    authTypes: ["api-key", "basic"],
    rateLimitRps: 15,
    sdkPackages: ["closeio"],
    primaryWebhookEvents: ["lead.created", "activity.call.completed", "opportunity.won"],
    keyFeatures: ["Smart Views", "Call / SMS Automation", "Lead Sequences", "Custom Fields"],
    usedBy: ["Fast-growing Startups", "SaaS SMBs", "Outbound Teams"],
  },
  {
    id: "pipedrive",
    name: "Pipedrive CRM",
    category: "crm",
    apiDocsUrl: "https://developers.pipedrive.com/docs/api/v1",
    authTypes: ["oauth2", "api-key"],
    rateLimitRps: 10,
    sdkPackages: ["pipedrive"],
    primaryWebhookEvents: ["added.deal", "updated.deal", "added.person"],
    keyFeatures: ["Visual Pipelines", "Deal Stages", "Activity Management", "Webhook Filters"],
    usedBy: ["Mid-market SaaS", "Global Sales Teams", "Agencies"],
  },
  {
    id: "apollo",
    name: "Apollo.io",
    category: "crm",
    apiDocsUrl: "https://apolloio.github.io/apollo-api-docs/",
    authTypes: ["api-key"],
    rateLimitRps: 10,
    sdkPackages: ["apollo-client-api"],
    primaryWebhookEvents: ["contact.created", "sequence.finished", "email.replied"],
    keyFeatures: ["B2B Data Enrichment", "People Search", "Email Sequences", "Intent Signals"],
    usedBy: ["Ramp", "Stripe", "Dropbox", "Loom"],
  },
  {
    id: "gong",
    name: "Gong.io",
    category: "crm",
    apiDocsUrl: "https://app.gong.io/settings/api/documentation",
    authTypes: ["basic", "bearer"],
    rateLimitRps: 10,
    sdkPackages: ["gong-api"],
    primaryWebhookEvents: ["call.transcribed", "meeting.completed", "deal.risk_detected"],
    keyFeatures: ["Revenue Intelligence", "Call Transcripts", "Tracker Keywords", "Deal Warnings"],
    usedBy: ["LinkedIn", "HubSpot", "Zendesk", "Pinterest"],
  },

  // ── Billing, Fintech & Payments ─────────────────────────────────────
  {
    id: "stripe",
    name: "Stripe Billing & Payments",
    category: "billing",
    apiDocsUrl: "https://stripe.com/docs/api",
    authTypes: ["bearer", "hmac-webhook"],
    rateLimitRps: 100,
    sdkPackages: ["stripe", "@stripe/stripe-js"],
    primaryWebhookEvents: ["invoice.paid", "checkout.session.completed", "customer.subscription.updated"],
    keyFeatures: ["Idempotency-Key Header", "PaymentIntents", "Usage-based Billing", "Webhook Signatures"],
    usedBy: ["Amazon", "OpenAI", "Shopify", "GitHub"],
  },
  {
    id: "lemon-squeezy",
    name: "Lemon Squeezy",
    category: "billing",
    apiDocsUrl: "https://docs.lemonsqueezy.com/api",
    authTypes: ["bearer", "hmac-webhook"],
    rateLimitRps: 10,
    sdkPackages: ["@lemonsqueezy/lemonsqueezy.js"],
    primaryWebhookEvents: ["order_created", "subscription_updated", "license_key_created"],
    keyFeatures: ["Merchant of Record", "Global Tax Compliance", "License Key Management", "Customer Portal"],
    usedBy: ["Indie Hackers", "AI SaaS Developers", "Open Source Sponsors"],
  },
  {
    id: "paddle",
    name: "Paddle Billing v2",
    category: "billing",
    apiDocsUrl: "https://developer.paddle.com/api-reference/overview",
    authTypes: ["bearer", "hmac-webhook"],
    rateLimitRps: 20,
    sdkPackages: ["@paddle/paddle-node-sdk"],
    primaryWebhookEvents: ["subscription.activated", "transaction.completed", "adjustment.created"],
    keyFeatures: ["Merchant of Record", "Price Overrides", "Multi-currency Checkout", "Webhook HMAC"],
    usedBy: ["MacPaw", "Render", "Framed", "Tailwind CSS"],
  },
  {
    id: "chargebee",
    name: "Chargebee",
    category: "billing",
    apiDocsUrl: "https://apidocs.chargebee.com/docs/api/v2",
    authTypes: ["basic", "bearer"],
    rateLimitRps: 20,
    sdkPackages: ["chargebee-typescript"],
    primaryWebhookEvents: ["subscription_renewed", "payment_succeeded", "card_expired"],
    keyFeatures: ["Revenue Recognition", "Dunning Management", "Multi-entity Architecture", "Proration"],
    usedBy: ["Freshworks", "Okta", "Study.com", "Envato"],
  },
  {
    id: "brex",
    name: "Brex Corporate Cards",
    category: "billing",
    apiDocsUrl: "https://developer.brex.com/openapi/core_api/",
    authTypes: ["bearer", "oauth2"],
    rateLimitRps: 20,
    sdkPackages: ["brex-sdk"],
    primaryWebhookEvents: ["transfer.processed", "expense.status_updated", "card.issued"],
    keyFeatures: ["Corporate Cards", "Expense Management", "Budget Allocation", "Accounting Sync"],
    usedBy: ["DoorDash", "Scale AI", "Coinbase", "Retool"],
  },
  {
    id: "ramp",
    name: "Ramp Spend Management",
    category: "billing",
    apiDocsUrl: "https://docs.ramp.com/developer-api",
    authTypes: ["oauth2", "bearer"],
    rateLimitRps: 20,
    sdkPackages: ["ramp-api-client"],
    primaryWebhookEvents: ["transaction.created", "reimbursement.approved", "bill.paid"],
    keyFeatures: ["Spend Intelligence", "Card Controls", "AP Automation", "Automated Receipts"],
    usedBy: ["Shopify", "Webflow", "Notion", "Quora"],
  },

  // ── Support & Omnichannel ───────────────────────────────────────────
  {
    id: "zendesk",
    name: "Zendesk Support",
    category: "support",
    apiDocsUrl: "https://developer.zendesk.com/api-reference/ticketing/introduction/",
    authTypes: ["oauth2", "bearer", "basic"],
    rateLimitRps: 20,
    sdkPackages: ["node-zendesk"],
    primaryWebhookEvents: ["ticket.created", "ticket.status_changed", "comment.created"],
    keyFeatures: ["Ticketing API", "Sunshine Conversations", "SLA Targets", "Macro Automations"],
    usedBy: ["Uber", "Airbnb", "Slack", "Shopify"],
  },
  {
    id: "intercom",
    name: "Intercom Messenger & AI",
    category: "support",
    apiDocsUrl: "https://developers.intercom.com/docs/references/rest-api/api.intercom.io/",
    authTypes: ["bearer", "oauth2"],
    rateLimitRps: 25,
    sdkPackages: ["intercom-client"],
    primaryWebhookEvents: ["conversation.user.created", "ticket.state_updated", "contact.created"],
    keyFeatures: ["Fin AI Copilot", "Messenger Canvas", "Live Chat", "Outbound Series"],
    usedBy: ["Atlassian", "Amazon", "Meta", "Microsoft"],
  },
  {
    id: "freshdesk",
    name: "Freshdesk",
    category: "support",
    apiDocsUrl: "https://developers.freshdesk.com/api/",
    authTypes: ["basic", "api-key"],
    rateLimitRps: 15,
    sdkPackages: ["freshdesk-api"],
    primaryWebhookEvents: ["ticket_create", "ticket_update", "note_create"],
    keyFeatures: ["Ticket Routing", "Custom Ticket Fields", "Time Tracking", "Customer Portals"],
    usedBy: ["Pearson", "Deichmann", "Bridgestone", "Sony"],
  },
  {
    id: "front",
    name: "Front App",
    category: "support",
    apiDocsUrl: "https://dev.frontapp.com/reference/introduction",
    authTypes: ["bearer", "oauth2"],
    rateLimitRps: 20,
    sdkPackages: ["@frontapp/plugin-sdk"],
    primaryWebhookEvents: ["conversation_assigned", "message_received", "tag_added"],
    keyFeatures: ["Shared Inboxes", "Omnichannel Inbox", "Routing Rules", "Analytics"],
    usedBy: ["Shopify", "Culture Amp", "Lyft", "Branch"],
  },
  {
    id: "gorgias",
    name: "Gorgias E-commerce Helpdesk",
    category: "support",
    apiDocsUrl: "https://developers.gorgias.com/reference/introduction",
    authTypes: ["basic", "bearer"],
    rateLimitRps: 15,
    sdkPackages: ["gorgias-api-client"],
    primaryWebhookEvents: ["ticket-created", "ticket-updated", "satisfaction-survey-received"],
    keyFeatures: ["Shopify Native Actions", "Order Modification", "Macros with Variables", "Revenue Stats"],
    usedBy: ["Steve Madden", "Princess Polly", "Timbuk2", "Olapr"],
  },

  // ── Productivity & Workspaces ───────────────────────────────────────
  {
    id: "clickup",
    name: "ClickUp Workspace",
    category: "productivity",
    apiDocsUrl: "https://clickup.com/api/developer-portal/",
    authTypes: ["bearer", "oauth2"],
    rateLimitRps: 15,
    sdkPackages: ["clickup.js"],
    primaryWebhookEvents: ["taskCreated", "taskUpdated", "taskStatusUpdated", "taskCommentPosted"],
    keyFeatures: ["Hierarchy Traversal", "Custom Fields", "Time Tracking", "Subtasks & Checklists"],
    usedBy: ["Netflix", "Spotify", "IBM", "Booking.com"],
  },
  {
    id: "notion",
    name: "Notion API",
    category: "productivity",
    apiDocsUrl: "https://developers.notion.com/reference/intro",
    authTypes: ["bearer"],
    rateLimitRps: 3,
    sdkPackages: ["@notionhq/client"],
    primaryWebhookEvents: ["page_created", "page_updated", "comment_created"],
    keyFeatures: ["Databases & Blocks", "Relations & Rollups", "Pagination Cursor", "Rich Text Formatting"],
    usedBy: ["OpenAI", "Figma", "Pixar", "Headspace"],
  },
  {
    id: "slack",
    name: "Slack Platform",
    category: "productivity",
    apiDocsUrl: "https://api.slack.com/apis",
    authTypes: ["bearer", "oauth2"],
    rateLimitRps: 20,
    sdkPackages: ["@slack/web-api", "@slack/bolt"],
    primaryWebhookEvents: ["message.channels", "app_mention", "workflow_step_execute"],
    keyFeatures: ["Block Kit UI", "Modal Views", "Socket Mode", "Slash Commands"],
    usedBy: ["Target", "Intuit", "Spotify", "Time"],
  },
  {
    id: "linear",
    name: "Linear",
    category: "productivity",
    apiDocsUrl: "https://developers.linear.app/docs/graphql/working-with-the-graphql-api",
    authTypes: ["bearer", "oauth2"],
    rateLimitRps: 25,
    sdkPackages: ["@linear/sdk"],
    primaryWebhookEvents: ["Issue.create", "Issue.update", "Comment.create", "Cycle.update"],
    keyFeatures: ["GraphQL Query/Mutation", "Cycles & Roadmaps", "Triage Inbox", "Realtime Webhooks"],
    usedBy: ["Vercel", "Ramp", "Retool", "Substack"],
  },
  {
    id: "jira",
    name: "Atlassian Jira Cloud",
    category: "productivity",
    apiDocsUrl: "https://developer.atlassian.com/cloud/jira/platform/rest/v3/intro/",
    authTypes: ["basic", "oauth2", "bearer"],
    rateLimitRps: 20,
    sdkPackages: ["jira-client"],
    primaryWebhookEvents: ["jira:issue_created", "jira:issue_updated", "sprint_started"],
    keyFeatures: ["JQL Advanced Search", "Workflows & Transitions", "Custom Fields", "Agile Boards"],
    usedBy: ["Cisco", "Square", "eBay", "Splunk"],
  },
  {
    id: "asana",
    name: "Asana Platform",
    category: "productivity",
    apiDocsUrl: "https://developers.asana.com/reference/rest-api-reference",
    authTypes: ["bearer", "oauth2"],
    rateLimitRps: 15,
    sdkPackages: ["asana"],
    primaryWebhookEvents: ["story.added", "task.changed", "project.added"],
    keyFeatures: ["Portfolios", "Milestones", "Webhook Handshakes (X-Hook-Secret)", "Custom Rules"],
    usedBy: ["Amazon", "Affirm", "Autodesk", "Vox Media"],
  },
  {
    id: "coda",
    name: "Coda Documents",
    category: "productivity",
    apiDocsUrl: "https://coda.io/developers/apis/v1",
    authTypes: ["bearer"],
    rateLimitRps: 10,
    sdkPackages: ["coda-js"],
    primaryWebhookEvents: ["automation.invoked", "row.created", "row.updated"],
    keyFeatures: ["Packs Platform", "Formula Engine", "Structured Tables", "Push Automations"],
    usedBy: ["DoorDash", "Figma", "Spotify", "Square"],
  },

  // ── Data, Analytics & Observability ─────────────────────────────────
  {
    id: "posthog",
    name: "PostHog Analytics",
    category: "analytics",
    apiDocsUrl: "https://posthog.com/docs/api",
    authTypes: ["api-key", "bearer"],
    rateLimitRps: 50,
    sdkPackages: ["posthog-node", "posthog-js"],
    primaryWebhookEvents: ["action_performed", "feature_flag_called", "person_created"],
    keyFeatures: ["Event Ingestion", "HogQL Direct Queries", "Feature Flags Evaluation", "Session Recordings"],
    usedBy: ["Y Combinator", "Airbyte", "Plausible", "ElevenLabs"],
  },
  {
    id: "mixpanel",
    name: "Mixpanel Analytics",
    category: "analytics",
    apiDocsUrl: "https://developer.mixpanel.com/reference/overview",
    authTypes: ["basic", "bearer"],
    rateLimitRps: 40,
    sdkPackages: ["mixpanel"],
    primaryWebhookEvents: ["event_ingested", "cohort_membership_changed"],
    keyFeatures: ["Event Track & Import", "JQL Scripting", "Cohort Sync", "Funnels & Retention"],
    usedBy: ["Uber", "DocuSign", "Rakuten", "Expedia"],
  },
  {
    id: "segment",
    name: "Twilio Segment CDP",
    category: "analytics",
    apiDocsUrl: "https://segment.com/docs/connections/sources/catalog/libraries/server/http-api/",
    authTypes: ["basic", "bearer"],
    rateLimitRps: 50,
    sdkPackages: ["@segment/analytics-node"],
    primaryWebhookEvents: ["identify", "track", "group", "alias"],
    keyFeatures: ["Customer Data Platform", "Identity Resolution", "Protocols Tracking Plan", "Integrations Router"],
    usedBy: ["Docker", "Intuit", "Typeform", "Fox"],
  },
  {
    id: "amplitude",
    name: "Amplitude Analytics",
    category: "analytics",
    apiDocsUrl: "https://www.docs.developers.amplitude.com/analytics/apis/http-v2-api/",
    authTypes: ["api-key", "basic"],
    rateLimitRps: 50,
    sdkPackages: ["@amplitude/analytics-node"],
    primaryWebhookEvents: ["user_property_update", "cohort_download"],
    keyFeatures: ["Behavioral Graph", "Identity Mapping", "Experimentation SDK", "Predictive Audiences"],
    usedBy: ["Atlassian", "Instacart", "NBCUniversal", "Peloton"],
  },
  {
    id: "datadog",
    name: "Datadog Observability",
    category: "analytics",
    apiDocsUrl: "https://docs.datadoghq.com/api/latest/",
    authTypes: ["api-key"],
    rateLimitRps: 50,
    sdkPackages: ["@datadog/datadog-api-client"],
    primaryWebhookEvents: ["alert.triggered", "monitor.status_changed", "incident.declared"],
    keyFeatures: ["Metrics Ingestion", "Log Pipelines", "APM Distributed Tracing", "Synthetic Tests"],
    usedBy: ["Samsung", "Nasdaq", "Comcast", "Whole Foods"],
  },
  {
    id: "snowflake",
    name: "Snowflake SQL API",
    category: "analytics",
    apiDocsUrl: "https://docs.snowflake.com/en/developer-guide/sql-api/index",
    authTypes: ["bearer", "oauth2"],
    rateLimitRps: 20,
    sdkPackages: ["snowflake-sdk"],
    primaryWebhookEvents: ["pipe.data_loaded", "task.failed", "alert.triggered"],
    keyFeatures: ["SQL REST Execution", "Virtual Warehouses", "Time Travel", "Zero-Copy Cloning"],
    usedBy: ["Capital One", "Sony", "Canva", "Kraft Heinz"],
  },

  // ── DevOps, Cloud & BaaS ────────────────────────────────────────────
  {
    id: "cloudflare",
    name: "Cloudflare Platform",
    category: "devops",
    apiDocsUrl: "https://developers.cloudflare.com/api/",
    authTypes: ["bearer", "api-key"],
    rateLimitRps: 50,
    sdkPackages: ["cloudflare", "wrangler"],
    primaryWebhookEvents: ["worker_deployment_created", "dns_record_changed", "waf_rule_alert"],
    keyFeatures: ["Workers & KV", "D1 SQLite Database", "R2 Object Storage", "Zero Trust Rules"],
    usedBy: ["Discord", "DoorDash", "Shopify", "Garmin"],
  },
  {
    id: "vercel",
    name: "Vercel Platform",
    category: "devops",
    apiDocsUrl: "https://vercel.com/docs/rest-api",
    authTypes: ["bearer"],
    rateLimitRps: 20,
    sdkPackages: ["@vercel/sdk"],
    primaryWebhookEvents: ["deployment.created", "deployment.succeeded", "deployment.error"],
    keyFeatures: ["Serverless Functions", "Edge Middleware", "Edge Config", "Environment Secrets"],
    usedBy: ["The Washington Post", "Under Armour", "Chamberlain", "Loom"],
  },
  {
    id: "supabase",
    name: "Supabase BaaS",
    category: "devops",
    apiDocsUrl: "https://supabase.com/docs/reference/javascript/introduction",
    authTypes: ["bearer", "api-key"],
    rateLimitRps: 50,
    sdkPackages: ["@supabase/supabase-js"],
    primaryWebhookEvents: ["postgres_changes.insert", "postgres_changes.update", "auth.user_created"],
    keyFeatures: ["PostgreSQL Row Level Security (RLS)", "Realtime Channels", "Edge Functions", "Storage Buckets"],
    usedBy: ["Mozilla", "1Password", "GitHub", "Priceline"],
  },
  {
    id: "neon",
    name: "Neon Serverless Postgres",
    category: "devops",
    apiDocsUrl: "https://api-docs.neon.tech/reference/getting-started-with-neon-api",
    authTypes: ["bearer"],
    rateLimitRps: 20,
    sdkPackages: ["@neondatabase/serverless"],
    primaryWebhookEvents: ["project.created", "branch.created", "endpoint.suspended"],
    keyFeatures: ["Instant Database Branching", "Compute Autoscaling to Zero", "Point-in-Time Recovery", "Connection Pooling"],
    usedBy: ["Vercel Postgres", "Retool", "Mindtickle", "Koyeb"],
  },
  {
    id: "github",
    name: "GitHub Developer Platform",
    category: "devops",
    apiDocsUrl: "https://docs.github.com/en/rest",
    authTypes: ["bearer", "oauth2", "hmac-webhook"],
    rateLimitRps: 50,
    sdkPackages: ["@octokit/rest", "@octokit/webhooks"],
    primaryWebhookEvents: ["push", "pull_request", "workflow_run", "issues"],
    keyFeatures: ["REST & GraphQL APIs", "GitHub Actions CI/CD", "App Installation Tokens", "HMAC Signatures"],
    usedBy: ["100M+ Developers", "Global Open Source", "Enterprise Engineering"],
  },
  {
    id: "gitlab",
    name: "GitLab API",
    category: "devops",
    apiDocsUrl: "https://docs.gitlab.com/ee/api/rest/",
    authTypes: ["bearer", "oauth2"],
    rateLimitRps: 30,
    sdkPackages: ["@gitbeaker/rest"],
    primaryWebhookEvents: ["Push Hook", "Merge Request Hook", "Pipeline Hook", "Job Hook"],
    keyFeatures: ["CI/CD Pipeline Schedules", "Protected Branches", "Repository Forking", "Deploy Keys"],
    usedBy: ["Goldman Sachs", "Siemens", "T-Mobile", "Nvidia"],
  },

  // ── E-commerce & Lifecycle Marketing ────────────────────────────────
  {
    id: "shopify",
    name: "Shopify Commerce",
    category: "ecommerce",
    apiDocsUrl: "https://shopify.dev/docs/api/admin-rest",
    authTypes: ["bearer", "oauth2", "hmac-webhook"],
    rateLimitRps: 40,
    sdkPackages: ["@shopify/shopify-api"],
    primaryWebhookEvents: ["orders/create", "orders/paid", "products/update", "inventory_levels/update"],
    keyFeatures: ["GraphQL Admin API", "REST Admin API", "Leaky Bucket Rate Limiting", "HMAC SHA-256 Webhook Verification"],
    usedBy: ["Gymshark", "Allbirds", "Heinz", "Kylie Cosmetics"],
  },
  {
    id: "klaviyo",
    name: "Klaviyo Marketing Automation",
    category: "ecommerce",
    apiDocsUrl: "https://developers.klaviyo.com/en/reference/api-overview",
    authTypes: ["api-key", "oauth2"],
    rateLimitRps: 20,
    sdkPackages: ["klaviyo-api"],
    primaryWebhookEvents: ["profile_created", "event_tracked", "campaign_sent"],
    keyFeatures: ["Customer Profiles", "Predictive Analytics", "Segment Definitions", "Automated Flows"],
    usedBy: ["Chubbies", "Living Proof", "ColourPop", "Brooklinen"],
  },
  {
    id: "mailchimp",
    name: "Mailchimp Marketing",
    category: "ecommerce",
    apiDocsUrl: "https://mailchimp.com/developer/marketing/api/",
    authTypes: ["basic", "oauth2"],
    rateLimitRps: 10,
    sdkPackages: ["@mailchimp/mailchimp_marketing"],
    primaryWebhookEvents: ["subscribe", "unsubscribe", "campaign_send"],
    keyFeatures: ["Audience Lists", "Merge Tags", "Campaign Automation", "E-commerce Sync 3.0"],
    usedBy: ["Vogue", "TED", "Warby Parker", "Chronicle"],
  },
  {
    id: "activecampaign",
    name: "ActiveCampaign",
    category: "ecommerce",
    apiDocsUrl: "https://developers.activecampaign.com/reference/overview",
    authTypes: ["api-key"],
    rateLimitRps: 10,
    sdkPackages: ["activecampaign5"],
    primaryWebhookEvents: ["contact_add", "deal_add", "campaign_open"],
    keyFeatures: ["Customer Experience Automation", "Visual Builder", "Contact Scoring", "Event Tracking"],
    usedBy: ["Thrive Market", "Unbounce", "Museum of Ice Cream", "Morrison"],
  },
];

/**
 * ⚡ AsyncWorkerPool
 * Pool de execução assíncrona controlada para scraping de alta performance
 * com semáforo de concorrência e mitigação de saturação.
 */
export class AsyncWorkerPool {
  private concurrency: number;
  private running = 0;
  private queue: Array<() => void> = [];

  constructor(concurrency = 5) {
    this.concurrency = Math.max(1, concurrency);
  }

  public async run<T>(task: () => Promise<T>): Promise<T> {
    if (this.running >= this.concurrency) {
      await new Promise<void>((resolve) => this.queue.push(resolve));
    }

    this.running++;
    try {
      return await task();
    } finally {
      this.running--;
      if (this.queue.length > 0) {
        const next = this.queue.shift();
        if (next) next();
      }
    }
  }
}

/**
 * 🛠️ SaaSSkillGenerator
 * Sintetizador determinístico de documentação canônica (SKILL.md)
 * com contratos de segurança, webhooks criptográficos e exemplos de código.
 */
export class SaaSSkillGenerator {
  public generate(platform: SaaSPlatformDefinition, liveDocumentationSnippet?: string): string {
    const p = platform;
    const authHeadersExample = p.authTypes.includes("bearer")
      ? 'Authorization: `Bearer ${process.env.' + p.id.toUpperCase().replace(/[^A-Z0-9]/g, "_") + '_API_KEY}`'
      : p.authTypes.includes("basic")
      ? 'Authorization: `Basic ${Buffer.from(apiKey + ":").toString("base64")}`'
      : 'X-API-KEY: process.env.' + p.id.toUpperCase().replace(/[^A-Z0-9]/g, "_") + '_API_KEY';

    const cleanDocs = liveDocumentationSnippet
      ? `\n\n### 📑 Live Documentation Insights\n${liveDocumentationSnippet.trim().slice(0, 800)}\n`
      : "";

    const pascalName = p.id
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("");

    const markdown = `---
name: ${p.id}-integration
description: Enterprise integration skill for ${p.name}. Covers REST/GraphQL APIs, OAuth2/Bearer authentication, HMAC webhooks, rate limits, and resilience.
license: MIT
---

# ${p.name} — Enterprise Integration & Automation

Esta skill estabelece o padrão canônico para integração de alta performance, comunicação bidirecional e automação orientada a eventos com **${p.name}** (${p.category.toUpperCase()}).

## 1. Visão Geral da Plataforma

- **Categoria:** \`${p.category}\`
- **Documentação Oficial:** [${p.apiDocsUrl}](${p.apiDocsUrl})
- **Modelos de Autenticação Suportados:** ${p.authTypes.map((t) => `\`${t}\``).join(", ")}
- **Teto de Taxa (RPS Sugerido):** \`${p.rateLimitRps} requisições/segundo\`
- **SDKs Recomendados:** ${p.sdkPackages.map((s) => `\`${s}\``).join(", ") || "Nenhum SDK oficial (use REST nativo)"}
- **Adotado por:** ${p.usedBy.join(", ")}
${cleanDocs}
## 2. Autenticação & Gestão de Credenciais

A autenticação com ${p.name} deve ser gerenciada estritamente através de variáveis de ambiente seguras com fail-closed imediato:

\`\`\`typescript
// Carregamento resiliente de credenciais
const apiKey = process.env.${p.id.toUpperCase().replace(/[^A-Z0-9]/g, "_")}_API_KEY;
if (!apiKey) {
  throw new Error("${p.name} integration error: Environment variable ${p.id.toUpperCase().replace(/[^A-Z0-9]/g, "_")}_API_KEY is not defined");
}
\`\`\`

Headers padrão de requisição:
\`\`\`typescript
const headers: Record<string, string> = {
  "Content-Type": "application/json",
  "User-Agent": "Q1-Agent-Stack-Enterprise/2.0",
  ${authHeadersExample},
};
\`\`\`

## 3. Endpoints Canônicos & Funcionalidades-Chave

${p.keyFeatures.map((f) => `- **${f}:** Operação de primeira classe via API dedicada e tipada.`).join("\n")}

## 4. Webhooks & Verificação Criptográfica de Assinatura

Para garantir integridade e proteção contra ataques de repetição (Replay Attacks), todas as notificações de webhook devem validar a assinatura criptográfica antes do processamento:

\`\`\`typescript
import { createHmac, timingSafeEqual } from "node:crypto";

export function verify${pascalName}Webhook(
  rawBody: string,
  signatureHeader: string,
  secret: string
): boolean {
  if (!signatureHeader || !secret) return false;

  const computedSignature = createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  try {
    return timingSafeEqual(
      Buffer.from(signatureHeader, "utf8"),
      Buffer.from(computedSignature, "utf8")
    );
  } catch {
    return false;
  }
}
\`\`\`

Eventos monitorados:
${p.primaryWebhookEvents.map((evt) => `- \`${evt}\``).join("\n")}

## 5. Exemplo de Execução em TypeScript SOTA

\`\`\`typescript
import { z } from "zod";

const ${pascalName}ResponseSchema = z.object({
  success: z.boolean().default(true),
  id: z.string().optional(),
  data: z.record(z.unknown()).optional(),
}).passthrough();

export async function execute${pascalName}Request(
  endpointPath: string,
  payload?: Record<string, unknown>
) {
  const url = \`${p.apiDocsUrl.split("/docs")[0]}\${endpointPath}\`;
  
  const response = await fetch(url, {
    method: payload ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ${authHeadersExample},
      "Idempotency-Key": \`idemp-\${Date.now()}-\${Math.random().toString(36).slice(2)}\`,
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("${p.name} Rate limit atingido. Respeite a cota de ${p.rateLimitRps} RPS com backoff exponencial.");
    }
    throw new Error(\`${p.name} HTTP \${response.status}: \${response.statusText}\`);
  }

  const rawData = await response.json();
  return ${p.name.replace(/[^a-zA-Z0-9]/g, "")}ResponseSchema.parse(rawData);
}
\`\`\`

## 6. Resiliência: Circuit Breaker, Exponential Backoff e Idempotência

1. **Backoff Exponencial com Jitter:** Em caso de resposta \`429 Too Many Requests\` ou \`503 Service Unavailable\`, pausar com backoff \`t = base * 2^attempt + jitter\` (limite máximo de 3 tentativas).
2. **Idempotência Obrigatória:** Para operações financeiras ou de mutação de estado em lote, inclua sempre um header de idempotência único.
3. **Circuit Breaker:** Se 5 requisições consecutivas falharem, o circuito transiciona para \`OPEN\` durante 60 segundos antes de tentar novamente.

## 7. Limitações Declaradas & Quando Não Usar

- **Quando Não Usar:** Não utilize esta skill para operações sem credenciais ativas no ambiente ou para processamento síncrono de massas de dados acima de 50.000 registros (para grandes volumes, use as APIs de Bulk/Export assíncronas).
- **Tradeoffs:** O uso de requisições individuais ponto a ponto pode consumir a cota de ${p.rateLimitRps} RPS rapidamente; prefira endpoints batch sempre que disponíveis.

## 8. Referências Oficiais e Recursos

- [Documentação Oficial de APIs](${p.apiDocsUrl})
- [Repositório Q1 Agent Stack](https://github.com/kreftamarcio/q1-agent-stack)
- [Contratos Tipados da Skill](file:///home/marcio/.gemini/antigravity-ide/scratch/q1-agent-stack/src/scraper/types.ts)
`;

    return sanitizeIdentity(markdown);
  }
}

/**
 * 🚀 GlobalSaaSSkillScraper
 * Motor de alta performance para extração, auditoria e geração
 * de skills completas para o ecossistema SaaS global.
 */
export class GlobalSaaSSkillScraper {
  private firecrawlEngine: FirecrawlEngine;
  private e2bEngine: E2BEngine;
  private workerPool: AsyncWorkerPool;
  private generator: SaaSSkillGenerator;
  private cacheDir: string;

  constructor(options: {
    concurrency?: number;
    firecrawlApiKey?: string;
    e2bApiKey?: string;
    cacheDir?: string;
  } = {}) {
    this.firecrawlEngine = new FirecrawlEngine(options.firecrawlApiKey);
    this.e2bEngine = new E2BEngine({ apiKey: options.e2bApiKey });
    this.workerPool = new AsyncWorkerPool(options.concurrency ?? 5);
    this.generator = new SaaSSkillGenerator();
    this.cacheDir = options.cacheDir ?? join(process.cwd(), ".cache", "saas-scrapes");

    if (!existsSync(this.cacheDir)) {
      mkdirSync(this.cacheDir, { recursive: true });
    }
  }

  private getCachePath(url: string): string {
    const hash = createHash("sha256").update(url).digest("hex");
    return join(this.cacheDir, `${hash}.md`);
  }

  public async fetchLiveDocs(url: string): Promise<string | null> {
    const cacheFile = this.getCachePath(url);
    if (existsSync(cacheFile)) {
      try {
        return readFileSync(cacheFile, "utf-8");
      } catch {
        // falha de leitura no cache, continua
      }
    }

    let result: string | null = null;

    // 1. Tenta Firecrawl v2 Scrape (Bypass Cloudflare + Formato Markdown Limpo)
    if (this.firecrawlEngine.isConfigured()) {
      try {
        const scrapeResp = await this.firecrawlEngine.scrapeV2(url, {
          onlyMainContent: true,
          formats: ["markdown"],
        });
        if (scrapeResp?.markdown && scrapeResp.markdown.trim().length > 100) {
          result = scrapeResp.markdown;
        }
      } catch {
        // continua
      }
    }

    // 2. Fallback E2B MicroVM Sandbox
    if (!result && this.e2bEngine.isConfigured()) {
      try {
        const e2bResp = await this.e2bEngine.fetchUrl(url);
        if (e2bResp && e2bResp.trim().length > 100) {
          result = e2bResp;
        }
      } catch {
        // continua
      }
    }

    // 3. Fallback Fetch HTTP Nativo
    if (!result) {
      try {
        const res = await fetch(url, {
          headers: { "User-Agent": "Q1-Global-SaaS-Scraper/2.0" },
        });
        if (res.ok) {
          const text = await res.text();
          if (text.length > 100) result = text;
        }
      } catch {
        // falha silenciosa
      }
    }

    if (result) {
      try {
        writeFileSync(cacheFile, result, "utf-8");
      } catch {
        // gravação opcional
      }
    }

    return result;
  }

  /**
   * Executa a extração e síntese de uma plataforma SaaS
   */
  public async scrapePlatform(platform: SaaSPlatformDefinition): Promise<ScrapedSkillCandidate> {
    return this.workerPool.run(async () => {
      // 1. Tenta obter dados reais da documentação
      const liveDocs = await this.fetchLiveDocs(platform.apiDocsUrl);

      // 2. Gera o documento canônico da skill
      const content = this.generator.generate(platform, liveDocs || undefined);

      // 3. Extrai métricas
      const lines = content.split("\n");
      const body = content.replace(/^---[\s\S]*?---\n*/, "");
      const wordCount = body.split(/\s+/).filter(Boolean).length;
      const codeBlocksCount = (body.match(/```/g) || []).length / 2;

      // 4. Avalia com o scoring SOTA
      const evalResult = scoreSkill(
        `${platform.id}-integration`,
        `${platform.name} Integration`,
        `Enterprise integration skill for ${platform.name}. Covers REST/GraphQL APIs, OAuth2/Bearer authentication, HMAC webhooks, rate limits, and resilience.`,
        body,
        "MIT"
      );

      const candidate: ScrapedSkillCandidate = {
        id: `${platform.id}-integration`,
        name: `${platform.name} Integration`,
        description: `Enterprise integration skill for ${platform.name}. Covers REST/GraphQL APIs, OAuth2/Bearer authentication, HMAC webhooks, rate limits, and resilience.`,
        sourceRepo: "q1-agent-stack/global-saas",
        sourceUrl: platform.apiDocsUrl,
        domain: "integration",
        license: "MIT",
        wordCount,
        codeBlocksCount: Math.floor(codeBlocksCount),
        score: evalResult.score,
        status: evalResult.status,
        passedAudit: evalResult.status === "structurally_verified",
        content,
        metadata: {
          category: platform.category,
          authTypes: platform.authTypes,
          rateLimitRps: platform.rateLimitRps,
          sdkPackages: platform.sdkPackages,
          primaryWebhookEvents: platform.primaryWebhookEvents,
        },
      };

      return ScrapedSkillCandidateSchema.parse(candidate);
    });
  }

  /**
   * Executa o pipeline de colheita completo para todas as plataformas SaaS do catálogo
   */
  public async scrapeAll(
    platforms: SaaSPlatformDefinition[] = GLOBAL_SAAS_PLATFORMS
  ): Promise<ScraperRunReport> {
    const candidates: ScrapedSkillCandidate[] = [];
    const errors: string[] = [];

    const tasks = platforms.map(async (p) => {
      try {
        const candidate = await this.scrapePlatform(p);
        candidates.push(candidate);
      } catch (err: any) {
        errors.push(`Erro ao processar SaaS ${p.id}: ${err.message || String(err)}`);
      }
    });

    await Promise.all(tasks);

    const validCandidates = candidates.filter((c) => c.passedAudit);
    const rejected = candidates.filter((c) => !c.passedAudit);

    const report: ScraperRunReport = {
      timestamp: new Date().toISOString(),
      sourcesScanned: platforms.map((p) => p.id),
      totalDiscovered: platforms.length,
      totalValidCandidates: validCandidates.length,
      totalRejected: rejected.length,
      totalIngested: 0,
      candidates,
      errors,
    };

    return ScraperRunReportSchema.parse(report);
  }
}
