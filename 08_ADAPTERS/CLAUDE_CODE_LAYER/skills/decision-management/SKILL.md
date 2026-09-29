---
name: decision-management
description: "AIPDK DELIVERY skill. Make consequential choices traceable by recording context, options, rationale, gate class, owner, and consequences. Use when: Whenever a decision changes scope, architecture, risk acceptance, data handling, or delivery policy."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: decision-management

**Family:** DELIVERY  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/DELIVERY/decision-management/SKILL.md`

## 1. Purpose
Make consequential choices traceable by recording context, options, rationale, gate class, owner, and consequences.

## 2. When to Use
Whenever a decision changes scope, architecture, risk acceptance, data handling, or delivery policy.

## 3. When NOT to Use
Do not log routine implementation choices that have no meaningful future consequence.

## 4. Required Inputs
Decision context, options, evidence, constraints, gate classification, decision owner.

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
1. State the decision question and why it is needed now.
2. List viable options including defer/no-change when valid.
3. Compare options against explicit criteria and evidence; distinguish fact from forecast.
4. Classify gate using owning ADR: FATAL or QUALITY. Never downgrade severity ad hoc.
5. For FATAL, state specific risk and capture explicit second confirmation naming accepted risk and decision-maker.
6. Record decision, rationale, rejected alternatives, consequences, review/reversal trigger, date/owner.
7. Link affected artifacts and update them if the decision changes approved assumptions.

## 10. Decision Rules
Fatal risk acceptance requires explicit informed confirmation; absence of response is not consent.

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
DECISIONS.md entry and ADR update where architectural.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Decision question/options/rationale/owner clear; gate class consistent; consequences and reversal conditions recorded.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
Implements both FATAL and QUALITY gate protocol.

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
Return to owning workflow.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Solution Architect (technical/architectural) or Product Manager (scope/product)
- **Reviewer:** Security Reviewer for any risk acceptance touching security, privacy or production data; the human owner is always the decision-maker for FATAL items.

### Weight Classification
| Weight | Criteria (any one) | Record |
|---|---|---|
| **ADR** | hard to reverse; affects >1 app/package or a public contract; chooses technology, data store, auth model; accepts a FATAL risk | full ADR (`04_TEMPLATES/ADR.md`) + one-line DECISIONS entry linking it |
| **Log line** | reversible within one change; local to one app; QUALITY trade-off | one DECISIONS entry (format below) |
| **None** | implementation detail fully determined by existing decisions | nothing — do not inflate the log |

### Decision Loop
1. State the question and the forcing reason ("needed now because…"). No forcing reason → defer and record the trigger.
2. Search existing decisions first; if one applies, cite it instead of deciding again. If new evidence contradicts it, this is a *supersede* decision — say so.
3. Options (≥ 2 unless only one is viable, including "defer / no change"), compared against explicit criteria.
4. Classify weight and gate (FATAL / QUALITY). For FATAL: name the specific risk and obtain the explicit second confirmation naming it — a generic "ok" is not consent.
5. Record, link affected artifacts (changes, specs, ADRs), and update any artifact whose assumption changed.

### Mandatory Output Schema
Log line:
```markdown
- D-<NNN> <YYYY-MM-DD> [QUALITY|FATAL] <decision> — because <reason>; rejected <alternatives>; revisit if <trigger>; by <who>; links <change/ADR>
```
FATAL acceptance adds: `Accepted risk: <named risk> — confirmed by <who> "<their confirmation wording>"`.

### Exit Criteria
Done when the entry exists in the project's decision log (the file mapped by `project-bootstrap`), weight and gate are stated, superseded decisions are marked superseded, and linked artifacts are updated.

### Anti-patterns
- Logging every trivial choice until the log is unreadable.
- Re-deciding a settled question without citing or superseding the old decision.
- Recording a FATAL acceptance from silence or a generic "go ahead".

### Worked Example
Question: "Should the trip app keep its own login during migration?" Forcing reason: users exist in the old table. Existing decision found: ADR-001 "login only in the portal". Options: (a) keep old login until every user is linked, (b) cut over immediately. Weight: log line (reversible, local), QUALITY. Entry: `- D-014 2026-09-30 [QUALITY] Keep the trip app's own login until all accounts are linked to the portal — because unlinked users would be locked out; rejected immediate cut-over; revisit when every user has an external_user_id; by owner; links ADR-001, change link-trip-accounts`.
