---
name: successfactors-internal-mobility
description: >-
  Internal job marketplace, skill gap analysis, career pathing, and gig work management integrated with SAP SuccessFactors Recruiting (enterprise).
  Used by **Siemens**, **BMW**, **Nestlé**, **Shell**, **Unilever**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - successfactors
tags:
  - ats
  - successfactors
  - internal-mobility
  - recruiting
  - talent-acquisition
---

# SAP SuccessFactors Recruiting: Internal Mobility & Talent Marketplace

> Internal job marketplace, skill gap analysis, career pathing, and gig work management

## Overview

This skill provides enterprise-grade internal mobility & talent marketplace capabilities for **SAP SuccessFactors Recruiting**, a enterprise-tier ATS platform used by **Siemens**, **BMW**, **Nestlé**, **Shell**, **Unilever**.

## Platform Features

- `global-recruiting`
- `candidate-relationship`
- `job-distribution`
- `offer-management`
- `integration-center`

## API Reference

- Documentation: [SAP SuccessFactors Recruiting API](https://api.sap.com/package/SuccessFactorsRecruiting/)

## When to Use

- Automating internal mobility & talent marketplace workflows on SAP SuccessFactors Recruiting
- Building custom integrations with the SAP SuccessFactors Recruiting API
- Optimizing recruiter productivity for internal mobility tasks
- Creating reporting dashboards for internal mobility & talent marketplace metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than SAP SuccessFactors Recruiting (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Internal Job Posting

Implement internal job posting workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting internal-job-posting integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Skill Gap Analysis

Implement skill gap analysis workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting skill-gap-analysis integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Career Pathing

Implement career pathing workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting career-pathing integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Mentorship Matching

Implement mentorship matching workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting mentorship-matching integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Project Marketplace

Implement project marketplace workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting project-marketplace integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Lateral Moves

Implement lateral moves workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting lateral-moves integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Readiness

Implement succession readiness workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting succession-readiness integration
curl -X GET "https://api.sap.com/package/SuccessFactorsRecruiting/" \
  -H "Authorization: Bearer $SUCCESSFACTORS_API_KEY" \
  -H "Content-Type: application/json"
```

### Employee Development

Implement employee development workflows optimized for SAP SuccessFactors Recruiting. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# SAP SuccessFactors Recruiting employee-development integration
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
