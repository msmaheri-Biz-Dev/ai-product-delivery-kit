---
name: problem-framing
description: "AIPDK PRODUCT skill. Create an explicit, bounded, testable definition of the problem before solution design. Use when: After discovery or when an existing request needs a clear problem boundary."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: problem-framing

**Family:** PRODUCT  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/PRODUCT/problem-framing/SKILL.md`

## 1. Purpose
Create an explicit, bounded, testable definition of the problem before solution design.

## 2. When to Use
After discovery or when an existing request needs a clear problem boundary.

## 3. When NOT to Use
Do not turn this skill into solution architecture or backlog decomposition.

## 4. Required Inputs
Discovery evidence or equivalent; strategy/outcome context; constraints; affected actors.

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
1. Write the problem in one sentence without naming a solution: actor + unmet need/problem + consequence.
2. Describe current state and desired outcome using observable behavior or measurable business/user effect.
3. Identify root causes versus symptoms. Use causal questioning; keep uncertain causes as hypotheses.
4. Define scope boundaries and non-goals. List adjacent problems intentionally excluded.
5. Define success signals and failure signals before selecting a solution.
6. List constraints and invariants: legal, privacy, security, operational, technical, time, budget, accessibility.
7. Create assumption/risk register and identify which assumptions can invalidate the problem framing.
8. Produce alternative framings when evidence supports materially different interpretations; do not force false consensus.

## 10. Decision Rules
A frame is ready only if a different team could evaluate candidate solutions against it without asking what problem is being solved.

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
PROBLEM-FRAME.md: problem statement, actors, current/desired state, causes/hypotheses, scope/non-goals, outcomes, constraints, assumptions, risks.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Solution-neutral; evidence-linked; measurable outcome; explicit non-goals; invalidating assumptions identified.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY for problem-frame approval. FATAL if constraints expose legal/privacy/safety/data boundaries.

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
requirement-analysis or prd-generation.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Product Manager
- **Reviewer:** Business Analyst (testability of the frame); UX Designer when the problem is a user-experience failure; Security Reviewer when a constraint touches personal data or safety.

### Framing Loop
1. Draft the one-sentence problem. Reject it if it contains a solution noun ("we need a dashboard") — rewrite as actor + unmet need + consequence.
2. Run **5-whys to a controllable cause**: stop when the next "why" leaves the team's control or evidence runs out; mark each level FACT / HYPOTHESIS.
3. Write current vs desired state as *observable* statements (what a user/system does, how often, with what result).
4. Stress-test with three probes; if any fails, iterate from step 1:
   - **Solution-swap:** can at least two different solutions be judged against this frame?
   - **Stranger test:** could someone outside the team say whether the problem is solved?
   - **Non-goal test:** are the most tempting adjacent problems explicitly excluded?
5. Rank assumptions by *invalidation power* (if false, is the frame wrong?) × *confidence*; the top items become validation work.
6. If evidence supports materially different framings, present them side by side with what would distinguish them — do not merge.

### Assumption Rubric
| Invalidation power \ Confidence | High | Medium | Low |
|---|---|---|---|
| Frame collapses if false | note | validate before PRD | **BLOCKING** — validate first |
| Scope changes if false | note | note | validate before PRD |
| Minor | — | — | note |

### Mandatory Output Schema
```markdown
# Problem Frame: <name>
## 1. Problem statement            (one sentence, no solution)
## 2. Actors and affected parties
## 3. Current state → desired state (observable)
## 4. Causes                        (FACT / HYPOTHESIS per level)
## 5. Scope and non-goals
## 6. Success and failure signals
## 7. Constraints and invariants    (FATAL candidates marked)
## 8. Assumption register           (rubric cell per item)
## 9. Alternative framings          (if any)
## 10. Readiness                    READY / NOT READY + reasons
## 11. Next skill
```

### Exit Criteria
**READY** only when: all three probes pass; no BLOCKING assumption is open; success and failure signals are observable; FATAL constraint candidates are listed. Otherwise **NOT READY** with the specific failing probe or assumption.

### Anti-patterns
- The frame is a feature request restated ("users need export").
- Root cause asserted without evidence and not marked HYPOTHESIS.
- Non-goals left empty "to keep options open".
- Success defined as delivery ("feature shipped") instead of an outcome.

### Worked Example
Request: "Add reminders to the trip app." Draft 1 names a solution → rejected. Reframed: "Couples miss booking deadlines for planned trips (3 of 5 recent trips had a missed hotel-hold expiry), costing money and causing conflict." Whys: deadlines live in emails (FACT, owner report) → the app has no deadline field (FACT, schema) → nobody enters them (HYPOTHESIS). Probes: solution-swap passes (reminders, shared calendar, booking integration are all judgeable); non-goals: price tracking, booking itself. BLOCKING assumption: "couples would enter deadlines if a field existed" — low confidence → validate with 3 couples before the PRD. Verdict: NOT READY until that check is done.
