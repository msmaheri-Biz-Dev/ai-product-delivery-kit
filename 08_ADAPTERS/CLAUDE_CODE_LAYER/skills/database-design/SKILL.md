---
name: database-design
description: "AIPDK ENGINEERING skill. Design durable data structures, ownership, constraints, lifecycle, access, and migration strategy. Use when: When persistent data or schema changes are required."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: database-design

**Family:** ENGINEERING  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/ENGINEERING/database-design/SKILL.md`

## 1. Purpose
Design durable data structures, ownership, constraints, lifecycle, access, and migration strategy.

## 2. When to Use
When persistent data or schema changes are required.

## 3. When NOT to Use
Do not choose a database technology before workload, consistency, lifecycle, and operational needs are known.

## 4. Required Inputs
Domain model, access patterns, data volume/growth, consistency requirements, privacy/retention, existing stores.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read upstream artifacts referenced by this skill.
- Check for unresolved Fatal Gates relevant to the work.
- Preserve existing approved decisions unless new evidence requires an explicit decision change.

## 7. Roles / Persona
Primary persona is selected from `01_PERSONAS` according to the family and task. Add specialist personas only when they materially change the analysis. Persona controls perspective; this Skill controls method.

## 8. Tools / Capabilities
Use only tools required to obtain authoritative evidence or perform the declared work. Tool availability is environment-specific. Never claim a connector, repository, source, test, or deployment was accessed unless it actually was.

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
Data ownership and lifecycle precede schema convenience. Destructive migration requires explicit safety plan.

Cross-cutting rules:
- Separate **FACT / EVIDENCE / ASSUMPTION / DECISION / UNKNOWN**.
- Prefer authoritative, current evidence over recollection or convention.
- Do not optimize a local metric by violating an approved constraint or Fatal Gate.
- When alternatives are materially different, make the trade-off explicit rather than hiding it in implementation.

## 11. Evidence & Assumption Rules
- Every consequential claim must be traceable to project evidence, source material, measurement, or an explicit assumption.
- Conflicting evidence remains visible until resolved.
- Inferred/generated metadata or conclusions must be labeled as inferred.
- If freshness matters, record source/version/date.
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution.

## 12. Output Contract
DATA-DESIGN.md/schema + migration plan + data classification/lifecycle.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Constraints enforce invariants; access patterns supported; privacy lifecycle explicit; migration and recovery testable.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for destructive/irreversible production-data operations or privacy violations; QUALITY for reversible schema/store choices.

**FATAL protocol:** stop; state the specific risk; require explicit second confirmation naming the accepted risk; record reason and decision-maker in `DECISIONS.md` before proceeding.  
**QUALITY protocol:** state the trade-off; accept simple approval/revision/rejection; record one decision line.

A gate's severity cannot be downgraded without updating the owning ADR first.

## 15. Failure & Escalation Rules
Stop or escalate when:
- a required authoritative source is unavailable and guessing would materially affect the result;
- evidence contradicts an approved decision;
- the requested action would bypass a Fatal Gate;
- tool output is incomplete/unverifiable for a consequential claim;
- the skill discovers that an upstream artifact is invalid.

When failing, return: **what failed → evidence → impact → safest next action**.

## 16. Dependencies
Dependencies are defined by the owning workflow and `SKILL-MAP.md`. Upstream approved artifacts remain authoritative unless explicitly superseded.

## 17. Next-Skill Routing
api-design; implementation-planning; security-review.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Solution Architect (new data model) or Software Engineer (schema change to an existing store)
- **Reviewer:** Security Reviewer for classification, retention and access rules; the production-data owner for any migration on live data.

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
## 6. Migration plan
| Step | SQL / command | Class | Pre-check | Post-check | Reversible? |
|---|---|---|---|---|---|
## 7. Recovery: restore point to take, restore tested (date / evidence)
## 8. Open questions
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
