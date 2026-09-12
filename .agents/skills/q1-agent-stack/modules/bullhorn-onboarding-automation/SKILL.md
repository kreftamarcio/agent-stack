---
name: bullhorn-onboarding-automation
description: >-
  Pre-boarding workflows, document collection, orientation scheduling, and first-day experience integrated with Bullhorn (enterprise).
  Used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - bullhorn
tags:
  - ats
  - bullhorn
  - onboarding-automation
  - recruiting
  - talent-acquisition
---

# Bullhorn: Onboarding Automation

> Pre-boarding workflows, document collection, orientation scheduling, and first-day experience

## Overview

This skill provides enterprise-grade onboarding automation capabilities for **Bullhorn**, a enterprise-tier ATS platform used by **Randstad**, **Adecco**, **ManpowerGroup**, **Robert Half**.

## Platform Features

- `staffing-crm`
- `vms-integration`
- `credential-management`
- `shift-scheduling`
- `automation`

## API Reference

- Documentation: [Bullhorn API](https://bullhorn.github.io/rest-api-docs/)

## When to Use

- Automating onboarding automation workflows on Bullhorn
- Building custom integrations with the Bullhorn API
- Optimizing recruiter productivity for onboarding automation tasks
- Creating reporting dashboards for onboarding automation metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Bullhorn (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Pre Boarding Workflows

Implement pre boarding workflows workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn pre-boarding-workflows integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Document Collection

Implement document collection workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn document-collection integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### E Signatures

Implement e signatures workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn e-signatures integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Equipment Provisioning

Implement equipment provisioning workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn equipment-provisioning integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Buddy Assignment

Implement buddy assignment workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn buddy-assignment integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### Orientation Scheduling

Implement orientation scheduling workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn orientation-scheduling integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### New Hire Surveys

Implement new hire surveys workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn new-hire-surveys integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

### 90 Day Check Ins

Implement 90 day check ins workflows optimized for Bullhorn. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Bullhorn 90-day-check-ins integration
curl -X GET "https://bullhorn.github.io/rest-api-docs/" \
  -H "Authorization: Bearer $BULLHORN_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Bullhorn API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Bullhorn API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
