---
name: user-story-generation
description: "AIPDK PRODUCT skill. Turn approved requirements into independently understandable delivery slices with testable acceptance criteria. Use when: When work must enter a delivery backlog."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: user-story-generation

**Family:** PRODUCT  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/PRODUCT/user-story-generation/SKILL.md`

## 1. Purpose
Turn approved requirements into independently understandable delivery slices with testable acceptance criteria.

## 2. When to Use
When work must enter a delivery backlog.

## 3. When NOT to Use
Do not force every technical/enabler task into a fake user-story format.

## 4. Required Inputs
Requirements/PRD, domain rules, journeys, architecture constraints.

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
1. Group requirements by user outcome and workflow, not by UI screen or technical layer.
2. Slice vertically where possible so each story delivers observable value or learning.
3. Write story intent: actor, capability, outcome; add context when actor format would distort the work.
4. Write acceptance criteria using concrete Given/When/Then or equivalent rules, including negative and permission cases.
5. Link each story to requirement IDs and dependencies.
6. Identify enablers, spikes, migrations, and technical tasks separately.
7. Check INVEST-like properties pragmatically: independent enough, valuable, estimable, small enough, testable.
8. Flag stories too large or coupled and propose split dimensions: workflow step, business rule, data variant, permission, happy/error path.

## 10. Decision Rules
Do not split merely to make tickets smaller if the slices become non-testable or deliver no coherent behavior.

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
Backlog-ready stories/enablers with acceptance criteria, traceability, dependencies, and split notes.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Every story testable; no lost requirements; error/permission cases covered; technical work labeled honestly.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY for backlog acceptance.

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
backlog-prioritization; implementation-planning.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Business Analyst
- **Reviewer:** QA Engineer (acceptance criteria are testable); Software Engineer (slices are buildable independently); UX Designer for UI-heavy flows.

### Slicing Loop
1. Map requirements onto the user workflow (steps left→right, variants top→bottom). The first slice is the thinnest end-to-end path through all steps (walking skeleton).
2. For each candidate story, try split dimensions in this order until each story fits one change: **workflow step → business rule → data variant → role/permission → happy vs error path → interface (API before UI)**. Never split by technical layer — a "backend story" and a "frontend story" deliver nothing alone.
3. Write acceptance criteria as GIVEN/WHEN/THEN; each criterion becomes one `#### Scenario` in the change delta, so write them in that shape from the start.
4. Score each story on the readiness rubric; split or send back anything below threshold.

### Readiness Rubric (per story, 0–2 each; READY ≥ 9 of 12 and no zero)
| Criterion | 0 | 1 | 2 |
|---|---|---|---|
| Value | none observable | indirect | user/business-visible |
| Independent | blocked by an unbuilt story | soft dependency | none |
| Testable | vague criteria | some criteria | every criterion is WHEN/THEN with data |
| Small | > 1 change | ≈ 1 large change | ≤ 1 small change |
| Traceable | no requirement id | partial | every criterion → requirement id |
| Negative paths | none | some | permission + invalid input + failure covered |

### Mandatory Output Schema
```markdown
# Stories: <scope>
| ID | Story (actor · capability · outcome) | Requirement ids | Depends on | Score | Status |
|---|---|---|---|---|---|

## ST-<n>: <title>
- Intent: As <actor>, I can <capability>, so that <outcome>.
- Requirement ids:
- Acceptance criteria:
  - Scenario: <name> — GIVEN … WHEN … THEN …
- Enablers / spikes / migrations:
- Split notes:
```

### Exit Criteria
Stories are **backlog-ready** when every MUST requirement is covered by ≥1 story, every story scores READY, and dependencies form no cycle. Spikes carry a time-box and the question they answer.

### Change-Unit Integration
Each READY story becomes one change (`change-proposal`, verb-first id from the story title); its acceptance criteria become delta scenarios; its requirement ids become `REQ-<CODE>-<NNN>` ids.

### Anti-patterns
- Layer slicing ("API for X", "UI for X").
- Criteria that restate the story ("user can share a trip").
- Hidden work: migrations or permission changes buried inside a UI story.
- Splitting purely to hit a size target, producing untestable fragments.

### Worked Example
Requirement: "Members can share a trip read-only with a link that expires." Walking skeleton ST-1: create link + open it signed-out (happy path). ST-2: expiry after 7 days (business-rule split). ST-3: revoke link (role split: owner only). ST-4: signed-out RTL rendering (interface split). ST-1 scores Value 2, Independent 2, Testable 2, Small 2, Traceable 2, Negative 0 → a zero → add "WHEN the link id is unknown THEN 404" → Negative 1 → READY (11/12).
