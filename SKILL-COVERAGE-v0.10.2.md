# Skill Maturity Coverage — v0.10.2

26 skills (v0.10.0 adds `coordinate`, one real run on a five-app suite (v0.10.1 and v0.10.2 fix its findings); the other 25 unchanged from v0.7.0; v0.8.0 moved shared rules to `05_RULES/COMMON-PROTOCOL.md` without changing any method). Consolidation preserved every audited method verbatim in `references/`; the audit level of a consolidated skill is the lowest of the skills it absorbed.

## Audited or consolidated from audited skills — 21/25 (plus 3 field-tested below)
- DEFINE: `discovery` (v0.4.1 + v0.6.0), `requirements` (v0.4.1 + v0.4.2 + v0.6.0), `backlog` (v0.6.0)
- DESIGN: `architecture-design` (v0.4.1), `api-design`, `database-design` (v0.6.0)
- BUILD: `implementation-planning`, `coding`, `code-review` (v0.4.2)
- VERIFY: `testing`, `security-review` (v0.4.2)
- RELEASE: `release` (v0.6.0)
- GOVERN: `decision-management` (v0.6.0), `knowledge` (v0.6.0)
- INITIATE: `project-bootstrap` (v0.6.0)
- RAG: `rag-architecture` (v0.4.1), `rag-ingestion`, `rag-indexing`, `rag-retrieval`, `rag-generation`, `rag-evaluation` (stages v0.5.0)

## Field-tested — 4/25
`deliver`, `change-proposal`, `spec-baseline` (field test 01, two changes), `ux-design` change mode (one whole-app redesign on a second app).

## New in v0.9.0, not yet field-tested
Modes and references: `ux-design` direction and system modes and the design brief; `system-review` workflow with `architecture-design` assess, `security-review` system, `code-review` codebase, `testing` coverage-map; `spec-baseline` recheck; `aipdk trace` and `check-commit`.

## Promotion rule
Promotion requires domain audit against `05_RULES/skill-authoring-standard.md`, contract-complete artifacts, explicit gates, and truthful evidence. Structural coverage is not production validation. Field-tested means exercised once on a real project with its findings fixed; it is not a measured-outcome validation.
