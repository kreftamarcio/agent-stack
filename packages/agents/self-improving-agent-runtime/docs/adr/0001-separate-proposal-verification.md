# ADR 0001: Separate proposal from verification

Status: accepted.

An improving agent cannot evaluate or authorize its own mutation. Proposal, verification, authorization, and activation are separate capabilities with distinct identities. This adds orchestration cost but removes the most dangerous circular trust path.
