# Workflow: idea-to-product-fast

Use only when explicitly and manually selected by the human owner for small-scope, low-risk, short-lived products. This is a deliberate scope reduction, not a shortcut taken automatically.

`project-bootstrap → problem-framing (lightweight) → [Human Gate: FATAL — confirm fast-track is appropriate and explicitly accept the risk of reduced process/artifact coverage] → architecture-design (lite: fatal gates + key decisions only, no full PRD/ADR) → coding ↔ code-review → testing (critical scenarios only) → [Human Gate: FATAL — final fatal-gate check before release] → deployment → handoff`

## Rule
Selection of this workflow over `idea-to-product` is always manual and must be confirmed by the human owner; never inferred automatically from project size or urgency.

## Minimum required artifact
Even in fast-track mode, a minimal `GATES.md` must be produced from `04_TEMPLATES/GATES-LITE.md` before coding, containing at least:
- Fatal Gates (explicit, non-negotiable constraints)
- Key decisions with a one-line rationale each

This file is mandatory even when the full ADR/PRD is skipped.

## v0.6.0 rule
Coding still happens inside a change folder (`aipdk new <id> --workflow idea-to-product-fast`); `GATES.md` fatal gates are copied into the change's `gates.md`.
