---
name: lever-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with Lever (enterprise).
  Used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - lever
tags:
  - ats
  - lever
  - employer-branding
  - recruiting
  - talent-acquisition
---

# Lever: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **Lever**, a enterprise-tier ATS platform used by **Netflix**, **Atlassian**, **KPMG**, **Shopify**, **Figma**.

## Platform Features

- `crm-ats-hybrid`
- `nurture-campaigns`
- `visual-pipeline`
- `dei-dashboards`
- `archive-reasons`

## API Reference

- Documentation: [Lever API](https://hire.lever.co/developer/documentation)

## When to Use

- Automating employer branding & recruitment marketing workflows on Lever
- Building custom integrations with the Lever API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Lever (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever career-site-seo integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever evp-development integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever social-recruiting integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever glassdoor-management integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever employer-reviews integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever recruitment-content integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever job-ad-copywriting integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for Lever. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Lever employer-brand-metrics integration
curl -X GET "https://hire.lever.co/developer/documentation" \
  -H "Authorization: Bearer $LEVER_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Lever API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Lever API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
