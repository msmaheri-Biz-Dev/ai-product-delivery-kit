# lessons-learned — method reference for `knowledge`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (deep audit: delivery completion)). Kept verbatim except for boilerplate now stated once in `knowledge/SKILL.md`. Load this file only when `knowledge` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Convert delivery outcomes and failures into reusable, evidence-based improvements to product, engineering, and the Kit.

## 2. When to Use
After releases, incidents, milestones, or repeated friction.

## 3. When NOT to Use
Do not create generic retrospective statements without an observed event and proposed change.

## 4. Required Inputs
Outcomes, incidents, metrics, review comments, delays, user feedback, workflow/skill friction.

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

## 12. Output Contract
LESSONS.md entries and proposed Kit changes.

## 13. Quality Checklist
Evidence-based; actionable; validation defined; scope of applicability explicit.

## 14. Quality / Fatal Gates
QUALITY for methodology changes; FATAL if lesson exposes systemic unresolved safety/privacy/security risk.

## 17. Next-Skill Routing
decision-management/documentation as needed.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** the persona closest to the observed friction (Software Engineer, QA Engineer, Product Manager)
- **Reviewer:** Owner for project-local lessons; Kit Maintainer for proposed Kit changes.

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
### L-<NNN> <date> [mistake | improvement | feature | kit] <title>
- Observation (expected vs actual):
- Evidence: <change id / STATUS log line / deployment record>
- Contributing factor:
- Proposed change and expected effect:
- How we will know it worked:
- Status: proposed | approved | applied | validated | rejected | retired
- Destination: <set at review: rule file line | change id | Kit proposal>
```
Home: `<delivery-root>/LESSONS.md`, under the section of its type; written with `aipdk lessons add` (v0.13.0). The scope of the promotion rule above is decided at review and recorded as the Destination.

### Exit Criteria
Done when every lesson has evidence and a scope, Kit-change proposals meet the promotion rule, and applied lessons have a validation signal.

### Anti-patterns
- Generic lessons ("communicate better").
- Promoting a one-off into Kit-wide policy.
- Blame-oriented factors.
- Lessons that are never checked for effect.

### Worked Example
Observation: in 2 of 3 archived changes, `STATUS.md` shows a move back from `implementing` to `proposed` because the API error code for "not a member" was undecided. Evidence: logs of `add-sharing`, `link-trip-accounts`. Factor: each change invented its own error codes because the project has no shared error catalog. Scope: recurring in one project → project rule. Proposal: add `docs/api-errors.md` as the single home for error codes and a line in the project's agent rules: "`api-design` reuses codes from docs/api-errors.md; new codes are added there first". Validation: no backward stage move for undecided error codes in the next 3 API changes. Not promoted to the Kit: seen in one project only.
