---
name: teamtailor-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with Teamtailor (mid-market).
  Used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - teamtailor
tags:
  - ats
  - teamtailor
  - employer-branding
  - recruiting
  - talent-acquisition
---

# Teamtailor: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **Teamtailor**, a mid-market-tier ATS platform used by **Spotify**, **H&M**, **Volvo**, **Daniel Wellington**.

## Platform Features

- `employer-branding`
- `career-sites`
- `analytics`
- `connect-crm`
- `nurture-automation`

## API Reference

- Documentation: [Teamtailor API](https://docs.teamtailor.com/)

## When to Use

- Automating employer branding & recruitment marketing workflows on Teamtailor
- Building custom integrations with the Teamtailor API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Teamtailor (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor career-site-seo integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor evp-development integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor social-recruiting integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor glassdoor-management integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor employer-reviews integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor recruitment-content integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor job-ad-copywriting integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for Teamtailor. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Teamtailor employer-brand-metrics integration
curl -X GET "https://docs.teamtailor.com/" \
  -H "Authorization: Bearer $TEAMTAILOR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Teamtailor API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Teamtailor API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
