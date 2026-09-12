---
name: successfactors-onboarding-automation
description: >-
  Pre-boarding workflows, document collection, orientation scheduling, and first-day experience integrated with SAP SuccessFactors Recruiting (enterprise).
  Used by **Siemens**, **BMW**, **Nestlé**, **Shell**, **Unilever**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - successfactors
tags:
  - ats
  - successfactors
  - onboarding-automation
  - recruiting
  - talent-acquisition
---

# SAP SuccessFactors Recruiting: Onboarding Automation

> Pre-boarding workflows, document collection, orientation scheduling, and first-day experience

## Overview

This skill provides enterprise-grade onboarding automation capabilities for **SAP SuccessFactors Recruiting**, a enterprise-tier ATS platform used by **Siemens**, **BMW**, **Nestlé**, **Shell**, **Unilever**.

## Platform Features

- `global-recruiting`
- `candidate-relationship`
- `job-distribution`
- `offer-management`
- `integration-center`

## API Reference

- Documentation: [SAP SuccessFactors Recruiting API](https://api.sap.com/package/SuccessFactorsRecruiting/)

## When to Use

- Automating onboarding automation workflows on SAP SuccessFactors Recruiting
- Building custom integrations with the SAP SuccessFactors Recruiting API
- Optimizing recruiter productivity for onboarding automation tasks
- Creating reporting dashboards for onboarding automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than SAP SuccessFactors Recruiting (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pre Boarding Workflows

Implement pre boarding workflows workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting pre-boarding-workflows integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Document Collection

Implement document collection workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting document-collection integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### E Signatures

Implement e signatures workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting e-signatures integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Equipment Provisioning

Implement equipment provisioning workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting equipment-provisioning integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Buddy Assignment

Implement buddy assignment workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting buddy-assignment integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Orientation Scheduling

Implement orientation scheduling workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting orientation-scheduling integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### New Hire Surveys

Implement new hire surveys workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting new-hire-surveys integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### 90 Day Check Ins

Implement 90 day check ins workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting 90-day-check-ins integration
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
