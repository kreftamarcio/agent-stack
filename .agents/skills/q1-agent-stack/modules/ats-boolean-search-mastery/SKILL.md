---
name: ats-boolean-search-mastery
description: >-
  Advanced boolean search techniques for LinkedIn, GitHub, Google X-Ray, and internal ATS databases used by top tech recruiters
domain: automation
license: MIT
tier: expert
category: boolean-search
platform: cross-platform
tags:
  - ats
  - boolean-search
  - cross-platform
  - recruiting
  - talent-acquisition
---

# Boolean Search Mastery for Recruiters

> Advanced boolean search techniques for LinkedIn, GitHub, Google X-Ray, and internal ATS databases used by top tech recruiters

## Overview

Master the art and science of boolean search for talent sourcing.

## Boolean Operators

| Operator | Usage | Example |
|----------|-------|---------|
| AND | Both terms | `python AND django` |
| OR | Either term | `engineer OR developer` |
| NOT | Exclude | `manager NOT intern` |
| "" | Exact phrase | `"machine learning"` |
| () | Grouping | `(python OR java) AND senior` |
| * | Wildcard | `develop*` matches developer, development |

## Platform-Specific Searches

### LinkedIn Recruiter
```
("senior engineer" OR "staff engineer") AND (python OR golang) AND ("machine learning" OR "data science") NOT (intern OR junior OR associate)
```

### GitHub X-Ray
```
site:github.com "contributions" ("machine learning" OR "deep learning") (tensorflow OR pytorch) location:("San Francisco" OR "New York")
```

### Google X-Ray for Stack Overflow
```
site:stackoverflow.com "about me" "senior" "python" "AWS" -"looking for" inurl:users
```

### ATS Internal Database
```bash
# Greenhouse search via API
curl -X GET "https://harvest.greenhouse.io/v1/candidates?search=python+senior" \
  -H "Authorization: Basic $GREENHOUSE_API_KEY"
```

## Advanced Techniques

1. **Layered Search**: Start broad, then narrow
2. **Synonym Expansion**: Include role title variations
3. **Negative Filtering**: Exclude irrelevant results aggressively
4. **Skills Graph**: Map adjacent skills for broader reach
5. **Location Radius**: Use geographic modifiers

## Limitations

- Requires appropriate platform API credentials
- Subject to platform rate limits and API quotas
- Compliance requirements vary by jurisdiction
- Regular updates needed as platform APIs evolve
