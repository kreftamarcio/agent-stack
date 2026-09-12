---
name: personio-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with Personio (mid-market).
  Used by **N26**, **Pleo**, **Sennheiser**, **Delivery Hero**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - personio
tags:
  - ats
  - personio
  - employer-branding
  - recruiting
  - talent-acquisition
---

# Personio: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **Personio**, a mid-market-tier ATS platform used by **N26**, **Pleo**, **Sennheiser**, **Delivery Hero**.

## Platform Features

- `eu-gdpr-first`
- `all-in-one-hr`
- `recruiting-workflows`
- `absence-management`
- `payroll`

## API Reference

- Documentation: [Personio API](https://developer.personio.de/reference)

## When to Use

- Automating employer branding & recruitment marketing workflows on Personio
- Building custom integrations with the Personio API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Personio (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio career-site-seo integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio evp-development integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio social-recruiting integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio glassdoor-management integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio employer-reviews integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio recruitment-content integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio job-ad-copywriting integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for Personio. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Personio employer-brand-metrics integration
curl -X GET "https://developer.personio.de/reference" \
  -H "Authorization: Bearer $PERSONIO_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Personio API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Personio API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
