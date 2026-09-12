---
name: ats-onboarding-workflow-engine
description: >-
  Automated onboarding workflows with pre-boarding tasks, document collection, equipment provisioning, and 90-day integration programs
domain: automation
license: MIT
tier: advanced
category: onboarding-automation
platform: cross-platform
tags:
  - ats
  - onboarding-automation
  - cross-platform
  - recruiting
  - talent-acquisition
---

# Onboarding Workflow Engine

> Automated onboarding workflows with pre-boarding tasks, document collection, equipment provisioning, and 90-day integration programs

## Overview

Transform new hire onboarding from a checklist into a comprehensive integration experience.

## Onboarding Timeline

```mermaid
gantt
  title New Hire Onboarding Timeline
  dateFormat  YYYY-MM-DD
  section Pre-boarding
  Offer acceptance        :done, a1, 2026-01-01, 1d
  Background check        :active, a2, after a1, 5d
  Document collection     :a3, after a1, 7d
  Equipment order         :a4, after a1, 10d
  section Day 1
  Welcome session         :b1, 2026-01-15, 1d
  IT setup                :b2, 2026-01-15, 1d
  Buddy introduction      :b3, 2026-01-15, 1d
  section Week 1
  Team onboarding         :c1, 2026-01-16, 5d
  Tool training           :c2, 2026-01-16, 5d
  section 30-60-90
  30-day check-in         :d1, 2026-02-15, 1d
  60-day review           :d2, 2026-03-15, 1d
  90-day evaluation       :d3, 2026-04-15, 1d
```

## Automation Rules

```typescript
interface OnboardingWorkflow {
  trigger: "offer_accepted" | "start_date_minus_7" | "first_day" | "day_30" | "day_60" | "day_90";
  actions: OnboardingAction[];
  owner: "hr" | "hiring_manager" | "it" | "buddy" | "system";
}

const WORKFLOWS: OnboardingWorkflow[] = [
  {
    trigger: "offer_accepted",
    actions: [
      { type: "send_email", template: "welcome_package" },
      { type: "create_task", assignee: "it", task: "provision_equipment" },
      { type: "create_task", assignee: "hr", task: "initiate_background_check" },
      { type: "send_form", template: "new_hire_information" },
    ],
    owner: "system",
  },
];
```

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
