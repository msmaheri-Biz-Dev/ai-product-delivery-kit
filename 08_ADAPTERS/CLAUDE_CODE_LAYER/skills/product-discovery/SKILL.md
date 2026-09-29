---
name: product-discovery
description: "AIPDK PRODUCT skill. Reduce product uncertainty by converting evidence, stakeholder input, user needs, constraints, and unknowns into a traceable discovery record. Use when: Use for a new product/feature, a material pivot, or when the problem/need is not yet sufficiently evidenced."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: product-discovery

**Family:** PRODUCT  
**Status:** Agent-Executable v0.4.1  
**Source of truth:** `02_SKILLS/PRODUCT/product-discovery/SKILL.md`

## 1. Purpose
Reduce product uncertainty by converting evidence, stakeholder input, user needs, constraints, and unknowns into a traceable discovery record.

## 2. When to Use
Use for a new product/feature, a material pivot, or when the problem/need is not yet sufficiently evidenced.

## 3. When NOT to Use
Do not use to justify a preselected solution or when the task is only implementation of an already-approved requirement.

## 4. Required Inputs
Project context; available research, tickets, analytics, interviews, support data, strategy; known stakeholders; stated constraints.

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
1. Inventory evidence before asking questions. Tag every input as FACT, OBSERVATION, CLAIM, ASSUMPTION, DECISION, or UNKNOWN.
2. Separate problem statements from proposed solutions. Rewrite solution-shaped requests into underlying user/business outcomes.
3. Map actors: users, buyers, operators, approvers, affected non-users, and system stakeholders. Record their jobs, pains, gains, incentives, and conflicts.
4. Build an evidence table: claim → evidence → source → freshness → confidence → contradiction. Never merge contradictory evidence silently.
5. Identify the highest-impact uncertainties using impact × uncertainty. Ask only questions that can change scope, value, risk, or design.
6. Form testable opportunity hypotheses: For [actor], [problem] causes [impact]; if addressed, [measurable outcome] should improve.
7. Define discovery boundaries: in-scope, explicitly out-of-scope, regulatory/security/data constraints, and dependencies.
8. Produce a discovery synthesis and a ranked unknowns list. Mark what must be validated before problem framing versus what can wait.

## 10. Decision Rules
Evidence beats stakeholder seniority. Missing evidence must remain UNKNOWN. Prefer reversible learning experiments over premature scope commitment.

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
DISCOVERY.md with evidence map, actors, needs/outcomes, assumptions, contradictions, unknowns, opportunity hypotheses, and recommended next validation.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
No major claim lacks a source/status; problem and solution are separated; critical unknowns are ranked; contradictory evidence is visible; next validation is actionable.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL if discovery reveals privacy, safety, legal/licensing, or irreversible production-data risk. QUALITY when choosing among reversible discovery methods.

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
problem-framing; requirement-analysis only when the problem is already validated.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Foundational Skill

### Primary / Reviewer Personas
- **Primary:** Product Manager
- **Reviewer when material:** Business Analyst
- **Specialist reviewer:** Security/Privacy or domain specialist only when evidence triggers that need.

### Discovery Loop
Run the following loop until READY or blocked:
1. **Evidence pass:** inventory available evidence without interviewing the human for facts already present.
2. **Uncertainty pass:** rank unknowns as `Impact (1–3) × Uncertainty (1–3)`.
3. **Question batch:** ask at most **5 highest-value MATERIAL/BLOCKING questions** at a time.
4. **Synthesis pass:** update evidence table and hypotheses.
5. **Validation choice:** for each score ≥6, choose `ask / research / measure / experiment / defer`.
6. **Readiness check:** evaluate the exit criteria below.

### Evidence Confidence Rubric
- **HIGH:** direct measurement, authoritative record, repeated primary-user evidence, or binding policy.
- **MEDIUM:** credible stakeholder/domain evidence with partial corroboration.
- **LOW:** single unverified claim, analogy, model inference, or stale evidence.
- **UNKNOWN:** no usable evidence.

Confidence is not probability. Record contradictions separately.

### Mandatory `DISCOVERY.md` Schema
```markdown
# Discovery
## 1. Decision Context
## 2. Problem Signals
## 3. Actors & Jobs
## 4. Evidence Register
| ID | Claim | Type | Evidence/Source | Freshness | Confidence | Contradiction |
## 5. Problem vs Proposed Solution
## 6. Opportunity Hypotheses
| ID | Actor | Problem | Impact | Expected Outcome | Evidence |
## 7. Unknowns & Validation
| ID | Unknown | Impact | Uncertainty | Score | Validation Method | Blocking? |
## 8. Scope / Non-Scope
## 9. Constraints & Fatal Risks
## 10. Discovery Decisions
## 11. Readiness
## 12. Recommended Next Skill
```

### Exit Criteria
**READY for `problem-framing` only when:**
- at least one problem signal has MEDIUM/HIGH evidence;
- target actor and affected outcome are identifiable;
- no BLOCKING unknown prevents safe framing;
- proposed solution has been separated from problem;
- critical constraints/Fatal risks are visible;
- high-impact contradictions have an owner or validation action.

Otherwise return `DISCOVERY NOT READY` and the minimum next validation actions.

### Worked Miniature Example
Input: “Build an AI assistant because support tickets are too slow.”

Correct discovery behavior:
- Do **not** accept “AI assistant” as the problem.
- Claim: “support tickets are too slow” → CLAIM until ticket-time evidence is found.
- Actor: customer + support agent.
- Unknown: which ticket classes cause delay? Impact=3, Uncertainty=3, Score=9.
- Validation: inspect ticket timestamps/categories before solution selection.
- Opportunity hypothesis: “For customers with repetitive account-status questions, long first-response time increases abandonment; reducing time-to-answer should reduce repeat contacts.”
