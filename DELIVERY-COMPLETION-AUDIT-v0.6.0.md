# Delivery Completion Audit — v0.6.0

Deep-audited and upgraded the 13 skills that remained at executable-contract level after v0.5.0:

| Family | Skills |
|---|---|
| PRODUCT (4) | `problem-framing`, `user-story-generation`, `backlog-prioritization`, `product-metrics` |
| ENGINEERING (3) | `api-design`, `database-design`, `deployment` |
| DELIVERY (6) | `project-bootstrap`, `decision-management`, `documentation`, `release-management`, `handoff`, `lessons-learned` |

## Audit focus (same standard as v0.4.1 / v0.4.2)
Each skill received `## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)` with:
- named primary and reviewer personas (from `01_PERSONAS`);
- a domain loop or rubric that removes interpretation (e.g. story readiness rubric, migration risk rubric, API compatibility rubric, release weight, decision weight);
- a mandatory output schema;
- READY / NOT READY exit criteria;
- anti-patterns;
- a concrete worked miniature example;
- integration with the v0.6.0 change unit where the skill touches it.

Sections 1–18 were not rewritten; the addendum refines them. Where an addendum is stricter than §9, the addendum governs.

## Key improvements
- **Proportionality:** `release-management` (light vs full release), `decision-management` (ADR vs log line vs nothing), `project-bootstrap` (adoption maps existing HANDOFF/ROADMAP/agent rules instead of duplicating them) — aimed at the finding that the Kit was too heavy for day-to-day work on a live codebase.
- **Project rules win on mechanics:** `deployment` and `project-bootstrap` defer to CLAUDE.md / AGENTS.md for git and deploy commands; Kit gates still apply on top.
- **Data safety:** migration risk rubric with FATAL classes and recorded restore points; destructive smoke checks only against throwaway records.
- **Traceability:** story criteria are written as delta scenarios; metrics' instrumentation and migration steps become change tasks; handoff derives state from `aipdk list` and `STATUS.md`.

## Also fixed
- The 18 RAG skills audited in v0.5.0 still carried `Status: Executable v0.4`; relabelled `Agent-Executable v0.5.0 (deep audit: RAG family)`.
- `ADR`, `API-SPEC`, `PRODUCT-BRIEF`, `RAG-EVAL` templates replaced the generic 7-heading skeleton with structures matching their skills.
- `validate.mjs` now enforces status labels, audit addenda and non-generic templates.

## Maturity
41/46 skills are Agent-Executable after deep audit. The 5 skills new in v0.6.0 remain *pending field audit* until exercised on a real project. Structural validation is not production validation.
