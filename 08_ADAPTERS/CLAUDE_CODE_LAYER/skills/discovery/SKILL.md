---
name: discovery
description: "AIPDK DEFINE skill. Establish, with evidence, whether a problem is worth solving and frame it precisely enough that solutions can be judged against it — from a raw idea or request to a bounded, testable problem frame. Use when: A new product idea, opportunity or stakeholder request with unclear evidence."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: discovery

**Family:** DEFINE  
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)  
**Source of truth:** `02_SKILLS/DEFINE/discovery/SKILL.md`

## 1. Purpose
Establish, with evidence, whether a problem is worth solving and frame it precisely enough that solutions can be judged against it — from a raw idea or request to a bounded, testable problem frame.

## 2. When to Use
- A new product idea, opportunity or stakeholder request with unclear evidence.
- A request that names a solution ("add X") before the problem is understood.
- Before `requirements` when the problem, users or outcomes are not yet explicit.

## 3. When NOT to Use
- The problem is already framed and approved — go to `requirements` or `change-proposal`.
- A defect with a clear expected behavior — use `bug-to-fix`.

## 4. Required Inputs
The idea or request; any evidence (user feedback, data, incidents, interviews); known constraints; stakeholder goals.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Check for unresolved Fatal Gates relevant to the work.

## 7. Roles / Persona
- **Primary:** Product Manager
- **Reviewer:** Business Analyst (testability of the frame); UX Designer when the problem is a user-experience failure; Security Reviewer or Domain Expert only when evidence touches privacy, safety or domain rules.

## 8. Tools / Capabilities
Use only tools required to obtain authoritative evidence. Never claim research, interviews or data that were not actually gathered.

## 9. Step-by-Step Execution Protocol
Choose the depth first:

| Mode | When | Steps |
|---|---|---|
| **frame** | evidence exists; the request needs a clear problem boundary | 4–8 |
| **full** | new product or weak evidence | 1–8 |

1. **Decision context:** what decision will this discovery inform, by when? (details: `references/product-discovery.md`)
2. **Signals and evidence register:** collect problem signals; rate each with the evidence-confidence rubric; separate FACT / EVIDENCE / ASSUMPTION.
3. **Actors and jobs:** who has the problem, in what situation, with what current workaround.
4. **Problem statement:** one sentence, actor + unmet need + consequence, no solution noun. (details: `references/problem-framing.md`)
5. **Causes:** 5-whys to a controllable cause, each level FACT or HYPOTHESIS.
6. **Probes:** solution-swap, stranger test, non-goal test — iterate until all pass.
7. **Scope, non-goals, success and failure signals, constraints** (FATAL candidates marked).
8. **Assumption register** ranked by invalidation power × confidence; BLOCKING assumptions become validation work before `requirements`.

## 10. Decision Rules
- A frame is ready only when someone outside the team could judge whether a solution solves it.
- Present materially different framings side by side; do not force consensus.
- Low-confidence, high-impact assumptions are validated before PRD work, not after.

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
`DISCOVERY.md` (full mode, schema in `references/product-discovery.md`) and/or a Problem Frame (schema in `references/problem-framing.md`), ending with READY / NOT READY and the next skill. `04_TEMPLATES/PRODUCT-BRIEF.md` for a stakeholder-facing summary.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Problem statement contains no solution.
- [ ] All three probes pass.
- [ ] Every claim has an evidence label.
- [ ] No BLOCKING assumption is open (or the verdict is NOT READY).
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY: owner approval of the problem frame and scope. FATAL: a constraint exposing legal, privacy, safety or data boundaries.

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
Upstream: `project-bootstrap`. References: `references/product-discovery.md` (discovery loop, evidence-confidence rubric, DISCOVERY.md schema), `references/problem-framing.md` (framing loop, probes, assumption rubric, schema).

## 17. Next-Skill Routing
READY → `requirements`. NOT READY → the validation work named in the assumption register, then back to step 8.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
Request: "Add reminders to the trip app." Mode: frame. Statement rewritten without the solution: couples miss booking deadlines (3 of 5 recent trips), costing money. Causes: deadlines live in emails (FACT), no deadline field (FACT), nobody would enter them (HYPOTHESIS, BLOCKING). Probes pass. Verdict: NOT READY — validate with 3 couples before `requirements`.

## 19. Agent Execution Addendum — v0.7.0
Consolidates `product-discovery` (v0.4.1 audit) and `problem-framing` (v0.6.0 audit). Their full loops, rubrics, schemas, exit criteria, anti-patterns and worked examples are preserved in `references/`; load the one matching the current step.

### Exit Criteria
READY when the frame passes all probes, evidence is labelled, success/failure signals are observable, FATAL candidates are listed and no BLOCKING assumption is open.

### Anti-patterns
Solution in the problem statement; research claimed but not done; success defined as "shipped"; empty non-goals.
