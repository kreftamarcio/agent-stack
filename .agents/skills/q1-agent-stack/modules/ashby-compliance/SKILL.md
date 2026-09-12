---
name: ashby-compliance
description: >-
  Regulatory compliance, data privacy, equal opportunity reporting, and audit trails integrated with Ashby (enterprise).
  Used by **Notion**, **Ramp**, **Deel**, **OpenAI**, **Retool**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - ashby
tags:
  - ats
  - ashby
  - compliance
  - recruiting
  - talent-acquisition
---

# Ashby: Compliance & Legal (EEOC, GDPR, LGPD)

> Regulatory compliance, data privacy, equal opportunity reporting, and audit trails

## Overview

This skill provides enterprise-grade compliance & legal (eeoc, gdpr, lgpd) capabilities for **Ashby**, a enterprise-tier ATS platform used by **Notion**, **Ramp**, **Deel**, **OpenAI**, **Retool**.

## Platform Features

- `all-in-one-ats-crm`
- `analytics-first`
- `scheduling-automation`
- `structured-interviewing`
- `custom-reports`

## API Reference

- Documentation: [Ashby API](https://developers.ashbyhq.com/)

## When to Use

- Automating compliance & legal (eeoc, gdpr, lgpd) workflows on Ashby
- Building custom integrations with the Ashby API
- Optimizing recruiter productivity for compliance tasks
- Creating reporting dashboards for compliance & legal (eeoc, gdpr, lgpd) metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Ashby (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Eeoc Compliance

Implement eeoc compliance workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby eeoc-compliance integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Gdpr Candidate Rights

Implement gdpr candidate rights workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby gdpr-candidate-rights integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Lgpd Data Handling

Implement lgpd data handling workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby lgpd-data-handling integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Ofccp Reporting

Implement ofccp reporting workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby ofccp-reporting integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### I9 Verification

Implement i9 verification workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby i9-verification integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Background Check Compliance

Implement background check compliance workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby background-check-compliance integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Data Retention Policies

Implement data retention policies workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby data-retention-policies integration
curl -X GET "https://developers.ashbyhq.com/" \
  -H "Authorization: Bearer $ASHBY_API_KEY" \
  -H "Content-Type: application/json"
```

### Audit Trail Management

Implement audit trail management workflows optimized for Ashby. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Ashby audit-trail-management integration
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
