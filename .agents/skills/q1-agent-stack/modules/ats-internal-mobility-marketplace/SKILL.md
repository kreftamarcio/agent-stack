---
name: ats-internal-mobility-marketplace
description: >-
  Internal talent marketplace with skill gap analysis, career pathing, project gigs, and succession planning for enterprise organizations
domain: automation
license: MIT
tier: advanced
category: internal-mobility
platform: cross-platform
tags:
  - ats
  - internal-mobility
  - cross-platform
  - recruiting
  - talent-acquisition
---

# Internal Mobility & Talent Marketplace

> Internal talent marketplace with skill gap analysis, career pathing, project gigs, and succession planning for enterprise organizations

## Overview

Retain top talent by enabling internal mobility before they look externally.

## Marketplace Architecture

```mermaid
graph TD
  A[Employee Profile] --> B[Skills Assessment]
  B --> C[Gap Analysis]
  C --> D[Development Plan]
  D --> E{Ready for Move?}
  E -->|Yes| F[Internal Job Board]
  E -->|No| G[Learning Path]
  G --> D
  F --> H[Internal Application]
  H --> I[Hiring Manager Review]
  I --> J[Transfer Process]
```

## Skill Gap Matrix

```typescript
interface SkillGap {
  employee: string;
  currentRole: string;
  targetRole: string;
  currentSkills: Skill[];
  requiredSkills: Skill[];
  gaps: {
    skill: string;
    currentLevel: number; // 1-5
    requiredLevel: number;
    developmentTime: string;
    resources: string[];
  }[];
  readinessScore: number; // 0-100
}
```

## Succession Planning

```python
# Identify succession candidates
def build_succession_pipeline(
    critical_roles: list[str],
    employees: list[dict],
) -> dict:
    """Map succession candidates for critical roles"""
    pipeline = {}
    for role in critical_roles:
        candidates = score_succession_candidates(role, employees)
        pipeline[role] = {
            "ready_now": [c for c in candidates if c["readiness"] >= 90],
            "ready_1yr": [c for c in candidates if 70 <= c["readiness"] < 90],
            "ready_2yr": [c for c in candidates if 50 <= c["readiness"] < 70],
            "risk_level": "critical" if not candidates else "managed",
        }
    return pipeline
```

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
