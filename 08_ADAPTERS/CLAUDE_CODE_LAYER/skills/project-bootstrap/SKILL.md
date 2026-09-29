---
name: project-bootstrap
description: "AIPDK DELIVERY skill. Initialize a project so subsequent skills operate from one explicit context, decision log, ownership model, and workflow. Use when: At the start of a project or when adopting the Kit into an existing project."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: project-bootstrap

**Family:** DELIVERY  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/DELIVERY/project-bootstrap/SKILL.md`

## 1. Purpose
Initialize a project so subsequent skills operate from one explicit context, decision log, ownership model, and workflow.

## 2. When to Use
At the start of a project or when adopting the Kit into an existing project.

## 3. When NOT to Use
Do not fabricate missing project facts just to complete the template.

## 4. Required Inputs
Project idea/charter, owner, goals, known constraints, repositories/docs, current stage.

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
1. Create project folder from PROJECTS/_template and assign stable project name/identifier.
2. Populate CONTEXT.md: problem/goal, users, scope status, constraints, systems, data sensitivity, current stage, source links.
3. Initialize DECISIONS.md and HANDOFF.md; preserve existing decisions from README/docs if adopting an existing project.
4. Inventory authoritative sources and tools; mark inaccessible or unverified sources.
5. Select workflow manually when required (especially idea-to-product-fast); otherwise route by explicit current goal.
6. Create initial task tracking for workflow steps and identify first human/Fatal Gate.
7. Record unknowns that block safe execution and ask only necessary questions.

## 10. Decision Rules
Context is authoritative only for explicitly recorded facts/decisions; stale or conflicting sources must be surfaced.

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
Initialized project context, decisions, handoff, workflow selection, task plan.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Owner/current stage clear; sources identified; constraints/data sensitivity captured; no fabricated facts.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL when fast-track eligibility or data/legal/safety boundary requires explicit confirmation; QUALITY for normal workflow choice.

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
product-discovery/problem-framing/rag-architecture according to selected workflow.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Product Manager (new product) or Solution Architect (adopting an existing codebase)
- **Reviewer:** the human owner — bootstrap ends with their confirmation of context and workflow.

### Mode Selection
| Situation | Mode |
|---|---|
| No code, idea or brief only | **greenfield** — copy `PROJECTS/_template/`, run `aipdk init` |
| Existing repository, with or without docs | **adoption** — map, don't copy (below) |

### Adoption Loop (existing project)
1. **Inventory what already plays each Kit role** before creating anything:
   | Kit role | Look for | If found |
   |---|---|---|
   | CONTEXT | README, CLAUDE.md, AGENTS.md, architecture docs | reference it; create `CONTEXT.md` only for missing facts |
   | DECISIONS | `docs/adr/`, `decisions/`, DECISIONS.md | keep it as the decision log; do not duplicate entries |
   | HANDOFF | HANDOFF.md, STATUS, NOTES | keep it; Kit handoff lines go there |
   | Backlog / plan | ROADMAP.md, issues, TODO | keep it; changes link to its items |
   | Agent rules | CLAUDE.md, AGENTS.md, CONTRIBUTING | authoritative for git/deploy; Kit adds gates only |
2. **Decide delivery roots:** one per independently owned/deployed unit (monorepo: per app), recorded in CONTEXT → `## Delivery Root`. Run `aipdk init` in each.
3. **Do not baseline specs yet.** Specs are captured per capability when a change first touches it (`spec-baseline`).
4. Write a **mapping note** (≤ 20 lines) into the existing agent rules file or CONTEXT: where Kit artifacts live, which existing files play which role, first command (`/deliver`).
5. Record open unknowns that block safe work (production data locations, deploy ownership) and ask only for those.

### Mandatory Output Schema
```markdown
# Bootstrap: <project> (<greenfield | adoption>)
## 1. Role mapping        (Kit role → existing file or new file)
## 2. Delivery roots       (path → owned app/unit)
## 3. Agent rules that override Kit defaults
## 4. First workflow and first change candidate
## 5. Blocking unknowns / owner questions
## 6. Owner confirmation   (who, date)
```

### Exit Criteria
READY when every Kit role maps to exactly one file, delivery roots exist and `aipdk validate --all` passes, the mapping note is in place, and the owner confirmed. Creating a second file for a role that an existing file already fills is a defect.

### Anti-patterns
- Copying the whole template into a mature repo and leaving empty duplicates beside the real HANDOFF/ROADMAP.
- Baselining every capability on day one.
- Letting Kit defaults override the project's deploy/confirmation rules.

### Worked Example
Adopting a pnpm monorepo with five apps, `HANDOFF.md`, `ROADMAP.md`, `CLAUDE.md` (worktree + ship rules) and `docs/adr/`. Mapping: CONTEXT → CLAUDE.md + ADR-001 (no new file); DECISIONS → `docs/adr/`; HANDOFF → existing HANDOFF.md; plan → ROADMAP.md; agent rules → CLAUDE.md (authoritative for git/deploy). Delivery roots: `apps/trip/delivery/`, `apps/coach/delivery/`, … (each app is its own worker and branch prefix). Mapping note: 12 lines appended to CLAUDE.md. First change candidate: the next ROADMAP item for the trip app. No specs baselined yet.
