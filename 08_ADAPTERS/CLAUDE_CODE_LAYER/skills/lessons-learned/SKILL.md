---
name: lessons-learned
description: "AIPDK DELIVERY skill. Convert delivery outcomes and failures into reusable, evidence-based improvements to product, engineering, and the Kit. Use when: After releases, incidents, milestones, or repeated friction."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: lessons-learned

**Family:** DELIVERY  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/DELIVERY/lessons-learned/SKILL.md`

## 1. Purpose
Convert delivery outcomes and failures into reusable, evidence-based improvements to product, engineering, and the Kit.

## 2. When to Use
After releases, incidents, milestones, or repeated friction.

## 3. When NOT to Use
Do not create generic retrospective statements without an observed event and proposed change.

## 4. Required Inputs
Outcomes, incidents, metrics, review comments, delays, user feedback, workflow/skill friction.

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
1. Collect concrete observations: expected vs actual, evidence, impact.
2. Identify contributing system/process factors without reducing analysis to individual blame.
3. Separate one-off anomaly from recurring pattern.
4. Propose specific change to rule/skill/template/tool/process and expected effect.
5. Define validation: how future work will show whether the lesson helped.
6. Assign owner and destination in reusable knowledge or project-specific context.
7. Retire lessons that are disproven or obsolete.

## 10. Decision Rules
Only promote a lesson into Kit-wide policy when evidence/generalizability is sufficient; otherwise keep it project-local.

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
LESSONS.md entries and proposed Kit changes.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Evidence-based; actionable; validation defined; scope of applicability explicit.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY for methodology changes; FATAL if lesson exposes systemic unresolved safety/privacy/security risk.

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
decision-management/documentation as needed.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** the persona closest to the observed friction (Software Engineer, QA Engineer, Product Manager)
- **Reviewer:** the human owner for project-local lessons; the Kit maintainer for proposed Kit changes.

### Lesson Loop
1. **Collect from records, not memory:** archived changes (`STATUS.md` logs — especially backward stage moves), clarifications that arrived late, failed or rolled-back deployments, gates that were missed, time spent vs expected.
2. For each observation write *expected vs actual*, evidence link, and impact.
3. Find contributing factors in the system (missing check, unclear template, wrong default), never "person X forgot".
4. **Classify scope** with the promotion rule below.
5. Propose one concrete change (rule / skill section / template field / CLI check / project agent rule) with its expected effect and how to tell whether it worked.
6. Review older lessons: retire those disproved or made obsolete by a later change.

### Promotion Rule
| Evidence | Destination |
|---|---|
| Seen once, one project | project-local lesson (project knowledge file) |
| Recurring in one project | project agent rules (CLAUDE.md / AGENTS.md) or project template |
| Seen in ≥ 2 projects, or a Kit mechanism clearly caused it | proposed Kit change (`07_MEMORY-KNOWLEDGE` entry + issue/PR to the Kit) |
| Exposes an unresolved safety/privacy/security risk | FATAL — stop and route to `decision-management` now |

### Mandatory Output Schema
```markdown
### L-<NNN> <date> — <title>
- Observation (expected vs actual):
- Evidence: <change id / STATUS log line / deployment record>
- Contributing factor:
- Scope: project-local | project rule | Kit change | FATAL
- Proposed change and expected effect:
- How we will know it worked:
- Status: proposed | applied | validated | retired
```

### Exit Criteria
Done when every lesson has evidence and a scope, Kit-change proposals meet the promotion rule, and applied lessons have a validation signal.

### Anti-patterns
- Generic lessons ("communicate better").
- Promoting a one-off into Kit-wide policy.
- Blame-oriented factors.
- Lessons that are never checked for effect.

### Worked Example
Observation: in 2 of 3 archived changes, `STATUS.md` shows a move back from `implementing` to `proposed` because the API error code for "not a member" was undecided. Evidence: logs of `add-sharing`, `link-trip-accounts`. Factor: each change invented its own error codes because the project has no shared error catalog. Scope: recurring in one project → project rule. Proposal: add `docs/api-errors.md` as the single home for error codes and a line in the project's agent rules: "`api-design` reuses codes from docs/api-errors.md; new codes are added there first". Validation: no backward stage move for undecided error codes in the next 3 API changes. Not promoted to the Kit: seen in one project only.
