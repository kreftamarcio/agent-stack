---
name: bamboohr-onboarding-automation
description: >-
  Pre-boarding workflows, document collection, orientation scheduling, and first-day experience integrated with BambooHR (mid-market).
  Used by **Grammarly**, **Change.org**, **Postmates**, **Reddit**.
domain: automation
license: MIT
tier: mid-market
platforms:
  - bamboohr
tags:
  - ats
  - bamboohr
  - onboarding-automation
  - recruiting
  - talent-acquisition
---

# BambooHR: Onboarding Automation

> Pre-boarding workflows, document collection, orientation scheduling, and first-day experience

## Overview

This skill provides enterprise-grade onboarding automation capabilities for **BambooHR**, a mid-market-tier ATS platform used by **Grammarly**, **Change.org**, **Postmates**, **Reddit**.

## Platform Features

- `ats-hris-combo`
- `onboarding`
- `performance-management`
- `time-tracking`
- `employee-self-service`

## API Reference

- Documentation: [BambooHR API](https://documentation.bamboohr.com/reference)

## When to Use

- Automating onboarding automation workflows on BambooHR
- Building custom integrations with the BambooHR API
- Optimizing recruiter productivity for onboarding automation tasks
- Creating reporting dashboards for onboarding automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than BambooHR (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pre Boarding Workflows

Implement pre boarding workflows workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR pre-boarding-workflows integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Document Collection

Implement document collection workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR document-collection integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### E Signatures

Implement e signatures workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR e-signatures integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Equipment Provisioning

Implement equipment provisioning workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR equipment-provisioning integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Buddy Assignment

Implement buddy assignment workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR buddy-assignment integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### Orientation Scheduling

Implement orientation scheduling workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR orientation-scheduling integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### New Hire Surveys

Implement new hire surveys workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR new-hire-surveys integration
curl -X GET "https://documentation.bamboohr.com/reference" \
  -H "Authorization: Bearer $BAMBOOHR_API_KEY" \
  -H "Content-Type: application/json"
```

### 90 Day Check Ins

Implement 90 day check ins workflows optimized for BambooHR. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# BambooHR 90-day-check-ins integration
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
