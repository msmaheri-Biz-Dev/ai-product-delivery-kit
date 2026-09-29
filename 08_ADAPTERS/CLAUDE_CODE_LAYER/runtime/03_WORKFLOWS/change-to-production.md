# Workflow: change-to-production

Default workflow for any behavior change or behavior-preserving refactor in an **existing codebase**. Every run is one change folder under `delivery/changes/<id>/` (`05_RULES/SPEC-CHANGE-CONTRACT.md`); `STATUS.md` is the single source of workflow state. Entry point: `deliver`.

`[spec-baseline — only for touched capabilities without a spec] → change-proposal (incl. clarify step) → [ux-design if the change adds or alters a user-facing flow] → [Human Gate: QUALITY — proposal + deltas approved; every FATAL gate gets agreed handling] → implementation-planning (tasks.md + context.md) → coding ↔ code-review → testing → [security-review if a security FATAL gate exists] → release (decision → [Human Gate: FATAL before any production-data write, migration or irreversible step] → deploy per project rules → verify → archive) → deliver (handoff)`

## Stage map
| STATUS stage | Produced by | Exit check |
|---|---|---|
| proposed | change-proposal | `aipdk validate <id>` |
| clarified | change-proposal (clarify step) | no open BLOCKING clarification |
| approved | owner (human gate) | no `open` gate |
| planned | implementation-planning | tasks cite requirement ids; context.md exists |
| implementing | coding ↔ code-review | — |
| verifying | testing | all tasks checked |
| shipped | release (deploy + verify) | evidence recorded; no `planned` gate |
| archived | release (archive step) | `aipdk validate --specs` |

## Rules
- Behavior-preserving refactors declare `Spec impact: none`; the base spec's scenarios are then the regression target, so `spec-baseline` is mandatory for them if no spec exists.
- Project rules (CLAUDE.md / AGENTS.md) define branches, merge and deploy mechanics; this workflow never overrides them and never relaxes their confirmations.
- One active change per coherent behavior shift; parallel agents work on different changes, never the same one.
