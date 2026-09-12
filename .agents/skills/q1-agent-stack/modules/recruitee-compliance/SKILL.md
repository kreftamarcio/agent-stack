---
name: recruitee-compliance
description: >-
  Regulatory compliance, data privacy, equal opportunity reporting, and audit trails integrated with Recruitee (Tellent) (mid-market).
  Used by **Hotjar**, **Vice**, **Toyota**, **Libertex**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - recruitee
tags:
  - ats
  - recruitee
  - compliance
  - recruiting
  - talent-acquisition
---

# Recruitee (Tellent): Compliance & Legal (EEOC, GDPR, LGPD)

> Regulatory compliance, data privacy, equal opportunity reporting, and audit trails

## Overview

This skill provides enterprise-grade compliance & legal (eeoc, gdpr, lgpd) capabilities for **Recruitee (Tellent)**, a mid-market-tier ATS platform used by **Hotjar**, **Vice**, **Toyota**, **Libertex**.

## Platform Features

- `collaborative-hiring`
- `career-site-builder`
- `pipeline-automation`
- `talent-pools`
- `gdpr-compliance`

## API Reference

- Documentation: [Recruitee (Tellent) API](https://docs.recruitee.com/reference)

## When to Use

- Automating compliance & legal (eeoc, gdpr, lgpd) workflows on Recruitee (Tellent)
- Building custom integrations with the Recruitee (Tellent) API
- Optimizing recruiter productivity for compliance tasks
- Creating reporting dashboards for compliance & legal (eeoc, gdpr, lgpd) metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Recruitee (Tellent) (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Eeoc Compliance

Implement eeoc compliance workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) eeoc-compliance integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Gdpr Candidate Rights

Implement gdpr candidate rights workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) gdpr-candidate-rights integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Lgpd Data Handling

Implement lgpd data handling workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) lgpd-data-handling integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Ofccp Reporting

Implement ofccp reporting workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) ofccp-reporting integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### I9 Verification

Implement i9 verification workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) i9-verification integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Background Check Compliance

Implement background check compliance workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) background-check-compliance integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Data Retention Policies

Implement data retention policies workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) data-retention-policies integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

### Audit Trail Management

Implement audit trail management workflows optimized for Recruitee (Tellent). Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Recruitee (Tellent) audit-trail-management integration
curl -X GET "https://docs.recruitee.com/reference" \
  -H "Authorization: Bearer $RECRUITEE_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Recruitee (Tellent) API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Recruitee (Tellent) API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
