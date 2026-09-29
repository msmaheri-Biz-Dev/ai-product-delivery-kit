# Workflow: feature-to-production
`requirements → [ux-design for flows that are new or changed] → backlog (stories + release cut) → for each story in the cut: change-to-production (change-proposal incl. clarify → approval → implementation-planning → coding ↔ code-review → testing → [security-review] → release) → deliver (handoff)`

## Rule
Every story that reaches coding runs as its own change under `delivery/changes/` (`05_RULES/SPEC-CHANGE-CONTRACT.md`). Requirement IDs from `requirements` become the `REQ-<CODE>-<NNN>` IDs in the change deltas, so traceability runs from requirement to story to task to test to archived spec.
