---
name: ats-assessment-platform-integration
description: >-
  Unified assessment integration hub connecting HackerRank, Codility, HireVue, Criteria Corp, and 20+ testing platforms with major ATS systems
domain: automation
license: MIT
tier: advanced
category: assessment-integration
platform: cross-platform
tags:
  - ats
  - assessment-integration
  - cross-platform
  - recruiting
  - talent-acquisition
---

# Assessment Platform Integration Hub

> Unified assessment integration hub connecting HackerRank, Codility, HireVue, Criteria Corp, and 20+ testing platforms with major ATS systems

## Overview

Connect assessment platforms to your ATS for seamless candidate evaluation workflows.

## Integration Matrix

| Assessment Platform | Type | ATS Integrations | API |
|-------------------|------|-------------------|-----|
| HackerRank | Coding | Greenhouse, Lever, Workday | REST |
| Codility | Coding | Greenhouse, SmartRecruiters | REST |
| HireVue | Video + AI | iCIMS, Workday, Taleo | REST |
| Criteria Corp | Cognitive | Greenhouse, BambooHR | REST |
| Karat | Live Interview | Greenhouse, Lever | Webhook |
| TestGorilla | Skills | Greenhouse, Workable | REST |
| Bryq | Cognitive + Culture | Greenhouse, Lever | REST |
| Pymetrics | Neuroscience | Workday, iCIMS | REST |

## Webhook Flow

```mermaid
sequenceDiagram
  participant ATS
  participant Assessment
  participant Candidate
  
  ATS->>Assessment: Trigger test (candidate_id, test_id)
  Assessment->>Candidate: Send test invitation
  Candidate->>Assessment: Complete test
  Assessment->>ATS: Webhook: results payload
  ATS->>ATS: Auto-advance if score >= threshold
```

## Implementation

```typescript
// Universal assessment connector
interface AssessmentResult {
  candidateId: string;
  testId: string;
  platform: string;
  score: number;
  maxScore: number;
  percentile: number;
  passed: boolean;
  completedAt: string;
  detailedResults: Record<string, unknown>;
}

async function handleAssessmentWebhook(
  payload: AssessmentResult,
  atsConfig: ATSConfig,
): Promise<void> {
  // Normalize scores across platforms
  const normalizedScore = normalizeScore(payload);
  
  // Update candidate in ATS
  await atsConfig.client.updateCandidate(payload.candidateId, {
    assessmentScore: normalizedScore,
    assessmentPassed: payload.passed,
  });
  
  // Auto-advance if threshold met
  if (payload.passed && atsConfig.autoAdvance) {
    await atsConfig.client.advanceCandidate(payload.candidateId);
  }
}
```

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
