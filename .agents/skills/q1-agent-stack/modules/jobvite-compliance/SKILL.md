---
name: jobvite-compliance
description: >-
  Regulatory compliance, data privacy, equal opportunity reporting, and audit trails integrated with Jobvite (Employ) (enterprise).
  Used by **Logitech**, **Premise Health**, **Shutterfly**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - jobvite
tags:
  - ats
  - jobvite
  - compliance
  - recruiting
  - talent-acquisition
---

# Jobvite (Employ): Compliance & Legal (EEOC, GDPR, LGPD)

> Regulatory compliance, data privacy, equal opportunity reporting, and audit trails

## Overview

This skill provides enterprise-grade compliance & legal (eeoc, gdpr, lgpd) capabilities for **Jobvite (Employ)**, a enterprise-tier ATS platform used by **Logitech**, **Premise Health**, **Shutterfly**.

## Platform Features

- `intelligent-messaging`
- `branded-career-sites`
- `internal-mobility`
- `employee-referrals`
- `dei-analytics`

## API Reference

- Documentation: [Jobvite (Employ) API](https://api.jobvite.com/)

## When to Use

- Automating compliance & legal (eeoc, gdpr, lgpd) workflows on Jobvite (Employ)
- Building custom integrations with the Jobvite (Employ) API
- Optimizing recruiter productivity for compliance tasks
- Creating reporting dashboards for compliance & legal (eeoc, gdpr, lgpd) metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Jobvite (Employ) (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Eeoc Compliance

Implement eeoc compliance workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) eeoc-compliance integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Gdpr Candidate Rights

Implement gdpr candidate rights workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) gdpr-candidate-rights integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Lgpd Data Handling

Implement lgpd data handling workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) lgpd-data-handling integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Ofccp Reporting

Implement ofccp reporting workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) ofccp-reporting integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### I9 Verification

Implement i9 verification workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) i9-verification integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Background Check Compliance

Implement background check compliance workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) background-check-compliance integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Data Retention Policies

Implement data retention policies workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) data-retention-policies integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

### Audit Trail Management

Implement audit trail management workflows optimized for Jobvite (Employ). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Jobvite (Employ) audit-trail-management integration
curl -X GET "https://api.jobvite.com/" \
  -H "Authorization: Bearer $JOBVITE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Jobvite (Employ) API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Jobvite (Employ) API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
