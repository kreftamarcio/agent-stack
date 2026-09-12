---
name: breezy-hr-compliance
description: >-
  Regulatory compliance, data privacy, equal opportunity reporting, and audit trails integrated with Breezy HR (smb).
  Used by **Small-mid enterprises worldwide**.
domain: automation
license: MIT
tier: smb
platforms:
  - breezy-hr
tags:
  - ats
  - breezy-hr
  - compliance
  - recruiting
  - talent-acquisition
---

# Breezy HR: Compliance & Legal (EEOC, GDPR, LGPD)

> Regulatory compliance, data privacy, equal opportunity reporting, and audit trails

## Overview

This skill provides enterprise-grade compliance & legal (eeoc, gdpr, lgpd) capabilities for **Breezy HR**, a smb-tier ATS platform used by **Small-mid enterprises worldwide**.

## Platform Features

- `drag-drop-pipeline`
- `automated-scheduling`
- `job-board-distribution`
- `team-collaboration`
- `gdpr-tools`

## API Reference

- Documentation: [Breezy HR API](https://developer.breezy.hr/)

## When to Use

- Automating compliance & legal (eeoc, gdpr, lgpd) workflows on Breezy HR
- Building custom integrations with the Breezy HR API
- Optimizing recruiter productivity for compliance tasks
- Creating reporting dashboards for compliance & legal (eeoc, gdpr, lgpd) metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Breezy HR (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Eeoc Compliance

Implement eeoc compliance workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR eeoc-compliance integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Gdpr Candidate Rights

Implement gdpr candidate rights workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR gdpr-candidate-rights integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Lgpd Data Handling

Implement lgpd data handling workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR lgpd-data-handling integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Ofccp Reporting

Implement ofccp reporting workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR ofccp-reporting integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### I9 Verification

Implement i9 verification workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR i9-verification integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Background Check Compliance

Implement background check compliance workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR background-check-compliance integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Data Retention Policies

Implement data retention policies workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR data-retention-policies integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

### Audit Trail Management

Implement audit trail management workflows optimized for Breezy HR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Breezy HR audit-trail-management integration
curl -X GET "https://developer.breezy.hr/" \
  -H "Authorization: Bearer $BREEZY_HR_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Breezy HR API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Breezy HR API credentials
- Rate limits apply per platform tier
- Some features require smb-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
