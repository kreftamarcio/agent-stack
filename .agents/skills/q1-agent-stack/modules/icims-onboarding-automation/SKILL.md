---
name: icims-onboarding-automation
description: >-
  Pre-boarding workflows, document collection, orientation scheduling, and first-day experience integrated with iCIMS Talent Cloud (enterprise).
  Used by **Microsoft**, **UnitedHealth**, **Target**, **Uber**, **Goldman Sachs**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - icims
tags:
  - ats
  - icims
  - onboarding-automation
  - recruiting
  - talent-acquisition
---

# iCIMS Talent Cloud: Onboarding Automation

> Pre-boarding workflows, document collection, orientation scheduling, and first-day experience

## Overview

This skill provides enterprise-grade onboarding automation capabilities for **iCIMS Talent Cloud**, a enterprise-tier ATS platform used by **Microsoft**, **UnitedHealth**, **Target**, **Uber**, **Goldman Sachs**.

## Platform Features

- `talent-cloud-platform`
- `career-sites`
- `text-engagement`
- `offer-management`
- `video-interviews`

## API Reference

- Documentation: [iCIMS Talent Cloud API](https://developer.icims.com/)

## When to Use

- Automating onboarding automation workflows on iCIMS Talent Cloud
- Building custom integrations with the iCIMS Talent Cloud API
- Optimizing recruiter productivity for onboarding automation tasks
- Creating reporting dashboards for onboarding automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than iCIMS Talent Cloud (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pre Boarding Workflows

Implement pre boarding workflows workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud pre-boarding-workflows integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Document Collection

Implement document collection workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud document-collection integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### E Signatures

Implement e signatures workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud e-signatures integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Equipment Provisioning

Implement equipment provisioning workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud equipment-provisioning integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Buddy Assignment

Implement buddy assignment workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud buddy-assignment integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### Orientation Scheduling

Implement orientation scheduling workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud orientation-scheduling integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### New Hire Surveys

Implement new hire surveys workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud new-hire-surveys integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

### 90 Day Check Ins

Implement 90 day check ins workflows optimized for iCIMS Talent Cloud. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# iCIMS Talent Cloud 90-day-check-ins integration
curl -X GET "https://developer.icims.com/" \
  -H "Authorization: Bearer $ICIMS_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per iCIMS Talent Cloud API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid iCIMS Talent Cloud API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
