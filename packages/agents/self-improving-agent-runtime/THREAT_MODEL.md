# Threat model

| Threat | Required control |
|---|---|
| Self-approval | proposerId must differ from verifierId |
| Evaluation gaming | hidden holdout cases and dataset hashes |
| Reward hacking | multi-metric gates plus invariant tests |
| Infinite evolution | hard iteration, time, and cost budgets |
| Poisoned memory | provenance and signed state hashes |
| Irreversible regression | atomic activation plus rollback reference |
| Fabricated evidence | reproducible run artifacts and content hashes |
