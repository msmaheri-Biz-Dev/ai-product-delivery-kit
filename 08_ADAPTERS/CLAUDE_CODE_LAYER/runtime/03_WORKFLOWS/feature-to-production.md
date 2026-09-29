# Workflow: feature-to-production
`requirement-analysis → user-story-generation → backlog-prioritization → implementation-planning (slice plan) → for each slice: change-to-production (change-proposal → clarify → approval → tasks/context → coding ↔ code-review → testing → security-review → release-management → deployment → change-archive) → handoff`

## v0.6.0 rule
Every slice that reaches coding runs as its own change under `delivery/changes/` (`05_RULES/SPEC-CHANGE-CONTRACT.md`). Requirement IDs from `requirement-analysis` become the `REQ-<CODE>-<NNN>` IDs in the change deltas, so traceability runs from requirement to task to test to archived spec.
