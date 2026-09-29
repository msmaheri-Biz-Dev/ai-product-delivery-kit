# Workflow: idea-to-product

`project-bootstrap → product-discovery → problem-framing → [Human Gate: QUALITY — problem/scope approval] → requirement-analysis → prd-generation → [Human Gate: QUALITY — PRD/scope approval] → architecture-design → [Human Gate: QUALITY — architecture approval; escalate to FATAL via owning ADR if the decision crosses a fatal data/security/safety/licensing/production-data boundary] → implementation-planning → coding ↔ code-review → testing → security-review → release-management → [Human Gate: FATAL — final release check for unresolved privacy/security, safety/ethical, licensing/copyright, or irreversible production-data risks] → deployment → handoff → lessons-learned`

## Gate note
A gate's classification is owned by the relevant ADR/GATES artifact. A QUALITY architecture gate must be reclassified in the owning ADR before proceeding if review discovers a fatal-risk category.

## v0.6.0 rule
After `implementation-planning`, each increment is executed as a change under `delivery/changes/` via `change-to-production` (from `change-proposal` onward). The PRD and ADRs stay the source of intent and decisions; `delivery/specs/` becomes the source of shipped behavior.
