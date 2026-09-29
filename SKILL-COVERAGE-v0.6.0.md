# Skill Maturity Coverage — v0.6.0

## Agent-Executable after deep audit — 41/46
- Product/architecture foundation (4, v0.4.1): `product-discovery`, `prd-generation`, `architecture-design`, `rag-architecture`
- Software delivery core (6, v0.4.2): `requirement-analysis`, `implementation-planning`, `coding`, `code-review`, `testing`, `security-review` — `implementation-planning`, `coding`, `testing` gained a v0.6.0 change-unit addendum (§20).
- RAG family (18, v0.5.0): see `SKILL-COVERAGE-v0.5.0.md`.
- Delivery completion (13, v0.6.0): `problem-framing`, `user-story-generation`, `backlog-prioritization`, `product-metrics`, `api-design`, `database-design`, `deployment`, `project-bootstrap`, `decision-management`, `documentation`, `release-management`, `handoff`, `lessons-learned` — see `DELIVERY-COMPLETION-AUDIT-v0.6.0.md`.

## Agent-Executable, new in v0.6.0, pending field audit — 5/46
`deliver`, `spec-baseline`, `clarify`, `change-proposal`, `change-archive`. Written to the full authoring standard and backed by a mechanical contract check (`09_TOOLS/aipdk.mjs`). Promotion requires at least one real change taken from `proposed` to `archived`.

## Promotion rule
Promotion requires domain audit against `05_RULES/skill-authoring-standard.md`, contract-complete artifacts, explicit gates, and truthful evidence. Structural coverage is not production validation. No skill in this Kit has yet been validated by measured outcomes on a real project.
