---
name: implementation-planning
description: "AIPDK BUILD skill. Convert approved scope and architecture into an executable, dependency-aware delivery plan with verification points. Use when: Before coding non-trivial work."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: implementation-planning

**Family:** BUILD  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/BUILD/implementation-planning/SKILL.md`

## 1. Purpose
Convert approved scope and architecture into an executable, dependency-aware delivery plan with verification points.

## 2. When to Use
Before coding non-trivial work.

## 3. When NOT to Use
Do not create fake precision for uncertain tasks; use spikes/ranges where needed.

## 4. Required Inputs
PRD/requirements, architecture/ADRs, backlog, team/tool constraints, release expectations.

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
1. Identify deliverable slices and map each to requirements and architecture components.
2. Build dependency graph including external approvals, data migrations, environments, contracts, and test fixtures.
3. Separate enabling work, feature slices, migrations, observability, security, documentation, and release work.
4. Estimate using ranges/confidence where uncertainty is meaningful; identify critical path.
5. Define implementation order that preserves deployability and backward compatibility.
6. Attach definition-of-done and verification evidence to each work item.
7. Plan feature flags, migration phases, rollback/roll-forward, and integration checkpoints.
8. Surface unresolved blockers and decisions; do not bury them inside tasks.

## 10. Decision Rules
Prefer thin end-to-end increments. Unknown high-risk work becomes an explicit spike, not a hidden estimate.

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
IMPLEMENTATION-PLAN.md + ordered work items/dependencies/checkpoints.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Traceable to scope; dependencies explicit; migration/release/testing included; uncertainty visible; each slice verifiable.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY; FATAL if plan includes unresolved destructive data/security actions.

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
coding; testing; release.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Core

### Primary / Reviewer Personas
- **Primary:** Software Engineer (planning perspective: sequencing, dependencies, risk)
- **Reviewers:** Solution Architect for dependency/architecture integrity; Product Manager for delivery slices.

### Planning Loop
1. Build `Requirement → Component → Change → Verification` map.
2. Identify hard dependencies and external prerequisites.
3. Create vertical delivery slices before component-only tasks.
4. Separate migrations, observability, tests, security, documentation and release work.
5. Assign uncertainty `LOW/MEDIUM/HIGH`; HIGH uncertainty with material impact becomes an explicit spike.
6. Order work to preserve backward compatibility and deployability.
7. Define evidence-of-done per slice.
8. Run critical-path and readiness checks.

### Mandatory Output Schema
```markdown
# Implementation Plan
## Scope & References
## Delivery Slices
| ID | Outcome | Requirements | Components | Dependencies | Risk | Verification |
## Enablers / Spikes
## Data / Migration Work
## Integration Work
## Test & Security Work
## Observability
## Release / Feature Flag / Rollback
## Dependency Graph
## Critical Path
## Blockers & Decisions
## Readiness
```

### Exit Criteria
READY for coding when the first slice is independently implementable/testable, required ADRs exist, no unresolved Fatal Gate blocks it, dependencies are available or sequenced, and rollback/migration behavior is defined where applicable.

### Worked Example
Do not plan “backend → frontend → tests.” Prefer “Slice 1: authorized user can submit request end-to-end behind feature flag,” including API, minimal UI, persistence, authorization, tests and telemetry needed to verify that slice.

## 20. Change-Unit Addendum (v0.6.0)
When the work runs inside a change folder (`05_RULES/SPEC-CHANGE-CONTRACT.md`), this skill's plan is persisted as two files instead of a free-form plan:
- `tasks.md` — ordered, grouped checklist; every task cites the requirement IDs it satisfies or `(non-functional)`; include test tasks next to the behavior they verify, migration/backup tasks before the code that needs them, and a final verification group.
- `context.md` — the implementer's context pack (template `04_TEMPLATES/change/context.md`): goal, requirements in scope, relevant code paths with why, contracts that must not break (including other apps/packages), decisions/constraints, exact check/test commands, open gates, known pitfalls. Paths and commands must be verified by reading the repository, not guessed.

Exit: `aipdk validate <id>` passes and `STATUS.md` moves to `planned`.
