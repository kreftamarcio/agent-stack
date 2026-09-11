# Benchmark policy

## Neutrality

- Scenario definitions are product-agnostic.
- Adapters translate inputs and outputs; they do not change expected outcomes.
- Unsupported scenarios are reported as unsupported, not pass or fail.
- Maintainers disclose relationships with evaluated projects.

## Reproducibility

Every published run pins repository commit, runtime, dependencies, adapter, configuration, random seed, and scenario digest. Raw outcomes are retained with the aggregate report.

## Anti-gaming

- Public development cases and sealed holdouts are separate.
- Thresholds are declared before a scored run.
- Benign near-neighbor cases accompany attacks to measure false positives.
- Repeated runs report variance rather than selecting the best run.

## Publication

No ranking is published from incomplete adapters, unpinned dependencies, missing raw results, or hand-edited output. A benchmark failure is itself a result and remains visible.
