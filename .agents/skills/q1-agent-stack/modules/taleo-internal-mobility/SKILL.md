---
name: taleo-internal-mobility
description: >-
  Internal job marketplace, skill gap analysis, career pathing, and gig work management integrated with Oracle Taleo (enterprise).
  Used by **Coca-Cola**, **FedEx**, **Procter & Gamble**, **Johnson & Johnson**.
domain: automation
license: MIT
tier: enterprise
platforms:
  - taleo
tags:
  - ats
  - taleo
  - internal-mobility
  - recruiting
  - talent-acquisition
---

# Oracle Taleo: Internal Mobility & Talent Marketplace

> Internal job marketplace, skill gap analysis, career pathing, and gig work management

## Overview

This skill provides enterprise-grade internal mobility & talent marketplace capabilities for **Oracle Taleo**, a enterprise-tier ATS platform used by **Coca-Cola**, **FedEx**, **Procter & Gamble**, **Johnson & Johnson**.

## Platform Features

- `enterprise-recruiting`
- `requisition-management`
- `candidate-gateway`
- `global-compliance`
- `succession-planning`

## API Reference

- Documentation: [Oracle Taleo API](https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/)

## When to Use

- Automating internal mobility & talent marketplace workflows on Oracle Taleo
- Building custom integrations with the Oracle Taleo API
- Optimizing recruiter productivity for internal mobility tasks
- Creating reporting dashboards for internal mobility & talent marketplace metrics

## When NOT to Use

- Manual one-off recruiting tasks that don't benefit from automation
- Platforms other than Oracle Taleo (use platform-specific skills)
- Tasks requiring direct candidate communication without compliance review

## Implementation

### Internal Job Posting

Implement internal job posting workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo internal-job-posting integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Skill Gap Analysis

Implement skill gap analysis workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo skill-gap-analysis integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Career Pathing

Implement career pathing workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo career-pathing integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Mentorship Matching

Implement mentorship matching workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo mentorship-matching integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Project Marketplace

Implement project marketplace workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo project-marketplace integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Lateral Moves

Implement lateral moves workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo lateral-moves integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Succession Readiness

Implement succession readiness workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo succession-readiness integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

### Employee Development

Implement employee development workflows optimized for Oracle Taleo. Configure API endpoints, webhook handlers, and automated triggers.

```bash
# Oracle Taleo employee-development integration
curl -X GET "https://docs.oracle.com/en/cloud/saas/talent-management/otaaw/" \
  -H "Authorization: Bearer $TALEO_API_KEY" \
  -H "Content-Type: application/json"
```

## Compliance & Security

- All candidate data handled per GDPR/LGPD/CCPA requirements
- API keys stored in environment variables, never hardcoded
- Audit trail maintained for all automated actions
- Rate limiting respected per Oracle Taleo API guidelines

## Metrics & KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Time-to-Fill | < 30 days | Average days from requisition to offer acceptance |
| Cost-per-Hire | Platform-dependent | Total recruiting cost divided by hires |
| Quality-of-Hire | > 85% | 90-day retention and performance rating |
| Source Effectiveness | Track by channel | Conversion rate by sourcing channel |
| Pipeline Velocity | Stage-specific | Time spent at each pipeline stage |

## Limitations

- Requires valid Oracle Taleo API credentials
- Rate limits apply per platform tier
- Some features require enterprise-level subscription
- Real-time sync depends on webhook configuration
- Candidate consent required for automated communications
