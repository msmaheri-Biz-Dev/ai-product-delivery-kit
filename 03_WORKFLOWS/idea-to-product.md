# Workflow: idea-to-product

`project-bootstrap → discovery (full) → [Human Gate: QUALITY — problem/scope approval] → requirements (prd mode, with metrics) → [Human Gate: QUALITY — PRD/scope approval] → [ux-design when the product has a user interface] → architecture-design (+ api-design / database-design as needed) → [Human Gate: QUALITY — architecture approval; escalate to FATAL via owning ADR if the decision crosses a fatal data/security/safety/licensing/production-data boundary] → backlog → first change: walking skeleton (repo, CI, deploy path, one end-to-end smoke test; light change, tasks marked (non-functional)) → for each story: change-to-production (change-proposal → approval → implementation-planning → coding ↔ code-review → testing → security-review → release, whose decision step is the FATAL release check) → knowledge (lessons)`

## Gate note
A gate's classification is owned by the relevant ADR/GATES artifact. A QUALITY architecture gate must be reclassified in the owning ADR before proceeding if review discovers a fatal-risk category.

## Rules
- The first change is always the walking skeleton, so behavior changes never mix with setting up infrastructure.
Each increment is executed as a change under `delivery/changes/`. The PRD and ADRs stay the source of intent and decisions; `delivery/specs/` becomes the source of shipped behavior.
