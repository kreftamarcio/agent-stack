---
name: taleo-employer-branding
description: >-
  Career site optimization, EVP development, social recruiting, and content strategy integrated with Oracle Taleo (enterprise).
  Used by **Coca-Cola**, **FedEx**, **Procter & Gamble**, **Johnson & Johnson**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - taleo
tags:
  - ats
  - taleo
  - employer-branding
  - recruiting
  - talent-acquisition
---

# Oracle Taleo: Employer Branding & Recruitment Marketing

> Career site optimization, EVP development, social recruiting, and content strategy

## Overview

This skill provides enterprise-grade employer branding & recruitment marketing capabilities for **Oracle Taleo**, a enterprise-tier ATS platform used by **Coca-Cola**, **FedEx**, **Procter & Gamble**, **Johnson & Johnson**.

## Platform Features

- `enterprise-recruiting`
- `requisition-management`
- `candidate-gateway`
- `global-compliance`
- `succession-planning`

## API Reference

- Documentation: [Oracle Taleo API](https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/)

## When to Use

- Automating employer branding & recruitment marketing workflows on Oracle Taleo
- Building custom integrations with the Oracle Taleo API
- Optimizing recruiter productivity for employer branding tasks
- Creating reporting dashboards for employer branding & recruitment marketing metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Oracle Taleo (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Career Site Seo

Implement career site seo workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo career-site-seo integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Evp Development

Implement evp development workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo evp-development integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Social Recruiting

Implement social recruiting workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo social-recruiting integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Glassdoor Management

Implement glassdoor management workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo glassdoor-management integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Reviews

Implement employer reviews workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo employer-reviews integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Recruitment Content

Implement recruitment content workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo recruitment-content integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Job Ad Copywriting

Implement job ad copywriting workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo job-ad-copywriting integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Employer Brand Metrics

Implement employer brand metrics workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo employer-brand-metrics integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Oracle Taleo API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Oracle Taleo API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
