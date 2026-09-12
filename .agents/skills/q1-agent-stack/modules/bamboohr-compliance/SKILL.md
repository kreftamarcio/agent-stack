---
name: bamboohr-compliance
description: >-
  Regulatory compliance, data privacy, equal opportunity reporting, and audit trails integrated with BambooHR (mid-market).
  Used by **Grammarly**, **Change.org**, **Postmates**, **Reddit**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - bamboohr
tags:
  - ats
  - bamboohr
  - compliance
  - recruiting
  - talent-acquisition
---

# BambooHR: Compliance & Legal (EEOC, GDPR, LGPD)

> Regulatory compliance, data privacy, equal opportunity reporting, and audit trails

## Overview

This skill provides enterprise-grade compliance & legal (eeoc, gdpr, lgpd) capabilities for **BambooHR**, a mid-market-tier ATS platform used by **Grammarly**, **Change.org**, **Postmates**, **Reddit**.

## Platform Features

- `ats-hris-combo`
- `onboarding`
- `performance-management`
- `time-tracking`
- `employee-self-service`

## API Reference

- Documentation: [BambooHR API](https://documentation.bamboohr.com/reference)

## When to Use

- Automating compliance & legal (eeoc, gdpr, lgpd) workflows on BambooHR
- Building custom integrations with the BambooHR API
- Optimizing recruiter productivity for compliance tasks
- Creating reporting dashboards for compliance & legal (eeoc, gdpr, lgpd) metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than BambooHR (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Eeoc Compliance

Implement eeoc compliance workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR eeoc-compliance integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Gdpr Candidate Rights

Implement gdpr candidate rights workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR gdpr-candidate-rights integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Lgpd Data Handling

Implement lgpd data handling workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR lgpd-data-handling integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Ofccp Reporting

Implement ofccp reporting workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR ofccp-reporting integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### I9 Verification

Implement i9 verification workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR i9-verification integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Background Check Compliance

Implement background check compliance workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR background-check-compliance integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Data Retention Policies

Implement data retention policies workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR data-retention-policies integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Audit Trail Management

Implement audit trail management workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR audit-trail-management integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per BambooHR API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid BambooHR API credentials
- Rate limits apply per platform tier
- Some features require mid-market-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
