# Skill Maturity Coverage — v0.8.0

25 skills (unchanged from v0.7.0; v0.8.0 moved shared rules to `05_RULES/COMMON-PROTOCOL.md` without changing any method). Consolidation preserved every audited method verbatim in `references/`; the audit level of a consolidated skill is the lowest of the skills it absorbed.

## Audited or consolidated from audited skills — 21/25
- DEFINE: `discovery` (v0.4.1 + v0.6.0), `requirements` (v0.4.1 + v0.4.2 + v0.6.0), `backlog` (v0.6.0)
- DESIGN: `architecture-design` (v0.4.1), `api-design`, `database-design` (v0.6.0)
- BUILD: `implementation-planning`, `coding`, `code-review` (v0.4.2)
- VERIFY: `testing`, `security-review` (v0.4.2)
- RELEASE: `release` (v0.6.0)
- GOVERN: `decision-management` (v0.6.0), `knowledge` (v0.6.0)
- INITIATE: `project-bootstrap` (v0.6.0)
- RAG: `rag-architecture` (v0.4.1), `rag-ingestion`, `rag-indexing`, `rag-retrieval`, `rag-generation`, `rag-evaluation` (stages v0.5.0)

## Pending field audit — 4/25
`deliver`, `change-proposal`, `spec-baseline`, `ux-design`. Written to the full authoring standard and, for the change unit, backed by `09_TOOLS/aipdk.mjs`. Promotion requires one real change taken from `proposed` to `archived`.

## Promotion rule
Promotion requires domain audit against `05_RULES/skill-authoring-standard.md`, contract-complete artifacts, explicit gates, and truthful evidence. Structural coverage is not production validation. No skill has yet been validated by measured outcomes on a real project.
