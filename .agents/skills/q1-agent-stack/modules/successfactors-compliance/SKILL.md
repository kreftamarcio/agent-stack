---
name: successfactors-compliance
description: >-
  Regulatory compliance, data privacy, equal opportunity reporting, and audit trails integrated with SAP SuccessFactors Recruiting (enterprise).
  Used by **Siemens**, **BMW**, **Nestlé**, **Shell**, **Unilever**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - successfactors
tags:
  - ats
  - successfactors
  - compliance
  - recruiting
  - talent-acquisition
---

# SAP SuccessFactors Recruiting: Compliance & Legal (EEOC, GDPR, LGPD)

> Regulatory compliance, data privacy, equal opportunity reporting, and audit trails

## Overview

This skill provides enterprise-grade compliance & legal (eeoc, gdpr, lgpd) capabilities for **SAP SuccessFactors Recruiting**, a enterprise-tier ATS platform used by **Siemens**, **BMW**, **Nestlé**, **Shell**, **Unilever**.

## Platform Features

- `global-recruiting`
- `candidate-relationship`
- `job-distribution`
- `offer-management`
- `integration-center`

## API Reference

- Documentation: [SAP SuccessFactors Recruiting API](https://api.sap.com/package/SuccessFactorsRecruiting/)

## When to Use

- Automating compliance & legal (eeoc, gdpr, lgpd) workflows on SAP SuccessFactors Recruiting
- Building custom integrations with the SAP SuccessFactors Recruiting API
- Optimizing recruiter productivity for compliance tasks
- Creating reporting dashboards for compliance & legal (eeoc, gdpr, lgpd) metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than SAP SuccessFactors Recruiting (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Eeoc Compliance

Implement eeoc compliance workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting eeoc-compliance integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Gdpr Candidate Rights

Implement gdpr candidate rights workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting gdpr-candidate-rights integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Lgpd Data Handling

Implement lgpd data handling workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting lgpd-data-handling integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Ofccp Reporting

Implement ofccp reporting workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting ofccp-reporting integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### I9 Verification

Implement i9 verification workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting i9-verification integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Background Check Compliance

Implement background check compliance workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting background-check-compliance integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Data Retention Policies

Implement data retention policies workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting data-retention-policies integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Audit Trail Management

Implement audit trail management workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting audit-trail-management integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per SAP SuccessFactors Recruiting API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid SAP SuccessFactors Recruiting API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
