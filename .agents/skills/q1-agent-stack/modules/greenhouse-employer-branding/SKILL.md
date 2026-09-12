---
name: greenhouse-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with Greenhouse (enterprise).
  Used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - greenhouse
tags:
  - ats
  - greenhouse
  - employer-branding
  - recruiting
  - talent-acquisition
---

# Greenhouse: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **Greenhouse**, a enterprise-tier ATS platform used by **Airbnb**, **Cisco**, **HubSpot**, **Wayfair**, **Nubank**, **Stripe**.

## Platform Features

- `structured-hiring`
- `scorecards`
- `interview-kits`
- `deia-reporting`
- `harvest-api`
- `job-board-api`

## API Reference

- Documentation: [Greenhouse API](https://developers.greenhouse.io/harvest.html)

## When to Use

- Automating employer branding & recruitment marketing workflows on Greenhouse
- Building custom integrations with the Greenhouse API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Greenhouse (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse career-site-seo integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse evp-development integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse social-recruiting integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse glassdoor-management integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse employer-reviews integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse recruitment-content integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse job-ad-copywriting integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for Greenhouse. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Greenhouse employer-brand-metrics integration
curl -X GET "https://developers.greenhouse.io/harvest.html" \
  -H "Authorization: Bearer $GREENHOUSE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Greenhouse API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Greenhouse API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
