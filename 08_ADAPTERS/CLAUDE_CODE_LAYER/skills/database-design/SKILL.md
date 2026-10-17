---
name: database-design
description: "AIPDK DESIGN skill. Design durable data structures, ownership, constraints, lifecycle, access, and migration strategy. Use when: When persistent data or schema changes are required."
---

## Claude Layer Runtime
AIPDK v0.13.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: database-design

**Family:** DESIGN  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/DESIGN/database-design/SKILL.md`

## 1. Purpose
Design durable data structures, ownership, constraints, lifecycle, access, and migration strategy.

## 2. When to Use
When persistent data or schema changes are required.

## 3. When NOT to Use
Do not choose a database technology before workload, consistency, lifecycle, and operational needs are known.

## 4. Required Inputs
Domain model, access patterns, data volume/growth, consistency requirements, privacy/retention, existing stores.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

## 9. Step-by-Step Execution Protocol
1. Identify entities/aggregates, ownership, identifiers, invariants, and lifecycle.
2. Derive read/write/query patterns and transaction boundaries.
3. Choose logical model and constraints; normalize/denormalize intentionally.
4. Define indexes from measured/expected access patterns and note write/storage cost.
5. Classify sensitive data; define encryption, access, retention, deletion, audit, and residency rules.
6. Design migrations: backward compatibility, backfill, dual-read/write if needed, validation, rollback/roll-forward.
7. Define backup/restore, RPO/RTO, archival, and data-quality checks.
8. Evaluate technology fit only after requirements; record trade-offs in ADR.

## 10. Decision Rules
Common protocol §5 applies, plus:

Data ownership and lifecycle precede schema convenience. Destructive migration requires explicit safety plan.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

DATA-DESIGN.md/schema + migration plan + data classification/lifecycle. Written at the path `DOCS-MAP.md` names for it (default under `docs/`); if it lives elsewhere, fix the map.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Constraints enforce invariants; access patterns supported; privacy lifecycle explicit; migration and recovery testable.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

FATAL for destructive/irreversible production-data operations or privacy violations; QUALITY for reversible schema/store choices.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

api-design; implementation-planning; security-review.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)
### Primary / Reviewer Personas
- **Primary:** Solution Architect (new data model) or Software Engineer (schema change to an existing store)
- **Reviewer:** Security Reviewer for classification, retention and access rules; Data Steward (production-data owner) for any migration on live data.

### Data Design Loop
1. **Ownership:** one owning service/app per table or collection. Cross-app reads go through an API, never a shared table.
2. **Entities and invariants:** for each entity list identifier strategy, required fields, invariants ("a vote belongs to exactly one trip member") and lifecycle states.
3. **Access patterns table** before indexes: query, frequency, latency need, filter/sort keys. Every index cites a pattern; every hot pattern has an index or a reason.
4. **Classify fields:** public / internal / personal / sensitive / secret. Personal and sensitive fields get retention, deletion and export rules.
5. **Migration plan** — classify with the risk rubric; for anything above *additive*, write the expand → migrate → contract sequence and its verification queries.
6. **Recovery:** backup or point-in-time restore available and *tested* for this store; record the restore point to take before migrating.

### Migration Risk Rubric
| Class | Examples | Gate |
|---|---|---|
| additive | new nullable column, new table, new index (small table) | QUALITY |
| backfill | populate a column from existing data | QUALITY + verification query before/after |
| constraining | NOT NULL, unique, FK on existing data | QUALITY + pre-check query proving no violators |
| destructive | drop/rename column or table, type narrowing, delete rows | **FATAL**: restore point recorded, owner confirmation naming the data, expand/contract used instead where possible |
| long-running / locking | rewrite of a large table | **FATAL** if production availability is at risk |

### Mandatory Output Schema
```markdown
# Data Design: <scope>

## 1. Ownership map                 (table → owning app)

## 2. Entities, identifiers, invariants, lifecycle

## 3. Access patterns → indexes

## 4. Field classification and retention

## 5. Schema (DDL or ORM schema excerpt)
Common protocol §1 applies.

## 6. Migration plan
Common protocol §2 applies, plus:

| Step | SQL / command | Class | Pre-check | Post-check | Reversible? |
|---|---|---|---|---|---|

## 7. Recovery: restore point to take, restore tested (date / evidence)
Common protocol §3 applies.

## 8. Open questions
Common protocol §4 applies, plus:

```

### Exit Criteria
READY when every table has one owner, every index cites an access pattern, personal fields have retention rules, every migration step has a class, pre-check and post-check, and every FATAL step has a recorded restore point plan and owner confirmation requirement.

### Change-Unit Integration
Migration steps become ordered tasks in `tasks.md` *before* code that depends on them; each FATAL step becomes a gate in `gates.md` (`planned` until the restore point is taken and verified).

### Anti-patterns
- Two apps writing the same table.
- Dropping a column in the same release that stops writing it.
- Indexes added "just in case".
- "Backup exists" asserted without a tested restore.

### Worked Example
Change: migrate trip queries to an ORM without behavior change. Ownership: `trips`, `votes`, `users` owned by the trip app. Schema generated from the existing SQL — class *none* (no DDL change). Adding migration `0011` (`external_user_id` nullable column): *additive*, QUALITY; pre-check `SELECT count(*) FROM users`, post-check column exists and count unchanged. Restore point: take a point-in-time bookmark before applying to production (FATAL gate stays `planned` until the bookmark id is recorded in `tasks.md` → Evidence).
