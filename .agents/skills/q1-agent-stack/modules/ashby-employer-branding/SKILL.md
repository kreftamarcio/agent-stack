---
name: ashby-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with Ashby (enterprise).
  Used by **Notion**, **Ramp**, **Deel**, **OpenAI**, **Retool**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - ashby
tags:
  - ats
  - ashby
  - employer-branding
  - recruiting
  - talent-acquisition
---

# Ashby: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **Ashby**, a enterprise-tier ATS platform used by **Notion**, **Ramp**, **Deel**, **OpenAI**, **Retool**.

## Platform Features

- `all-in-one-ats-crm`
- `analytics-first`
- `scheduling-automation`
- `structured-interviewing`
- `custom-reports`

## API Reference

- Documentation: [Ashby API](https://developers.ashbyhq.com/)

## When to Use

- Automating employer branding & recruitment marketing workflows on Ashby
- Building custom integrations with the Ashby API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Ashby (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby career-site-seo integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby evp-development integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby social-recruiting integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby glassdoor-management integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby employer-reviews integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby recruitment-content integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby job-ad-copywriting integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby employer-brand-metrics integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Ashby API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Ashby API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
