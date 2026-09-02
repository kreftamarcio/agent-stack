# Threat model

- Prompt injection hidden in docs or examples: parse all instruction-bearing content and trace sinks.
- Typosquatting/dependency confusion: canonical identity, source allowlists, lockfile graph.
- Capability creep in updates: mandatory version-to-version capability diff.
- Compromised publisher: signatures are evidence, never sole trust; run detonation and policy.
- Data exfiltration: default-deny network and secret access with telemetry.
- Scanner evasion: archive limits, recursion limits, encoding normalization, polyglot detection.
- TOCTOU: admission binds to immutable digest, never mutable tag.
