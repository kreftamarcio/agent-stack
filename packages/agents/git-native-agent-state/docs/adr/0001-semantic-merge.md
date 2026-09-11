# ADR 0001: Domain-aware semantic merge

Status: accepted.

Agent state cannot safely use generic line-based conflict resolution. Each domain owns an explicit merge strategy; identity and safety policy conflicts always require human resolution.
