---
name: release-management
description: "AIPDK DELIVERY skill. Determine whether a release candidate is ready, what is included, how it will be rolled out, and what residual risk is accepted. Use when: Before production release."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: release-management

**Family:** DELIVERY  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/DELIVERY/release-management/SKILL.md`

## 1. Purpose
Determine whether a release candidate is ready, what is included, how it will be rolled out, and what residual risk is accepted.

## 2. When to Use
Before production release.

## 3. When NOT to Use
Do not treat release notes or a green CI build as sufficient release approval.

## 4. Required Inputs
Candidate version, test/security results, scope, migrations, known defects, observability, rollback, approvals.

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
1. Freeze/identify exact candidate and included changes.
2. Verify required tests, security review, migrations, documentation, monitoring, and support readiness.
3. Review open defects and residual risks by severity and user/business impact.
4. Verify all Fatal Gates are resolved with required confirmations and decision records.
5. Define rollout strategy, rollback/roll-forward criteria, monitoring window, owners, communications.
6. Produce release recommendation GO/NO-GO/CONDITIONAL with evidence.
7. After approval, create release notes and deployment handoff.

## 10. Decision Rules
No GO while a required Fatal Gate is unresolved. Conditional GO must state measurable conditions and owner.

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
RELEASE-DECISION.md/release notes/readiness checklist.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Exact candidate known; evidence complete; residual risk explicit; recovery and monitoring ready.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for unresolved fatal risks; QUALITY for accepted reversible release trade-offs.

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
deployment.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Product Manager (go/no-go owner) with Software Engineer (evidence)
- **Reviewer:** Security Reviewer when any included change has a security gate; QA Engineer for evidence sufficiency.

### Release Weight
| Release | Criteria | Process |
|---|---|---|
| **Light** | single change, risk low, no migration, no FATAL gate, reversible by redeploy | readiness check inside the change's `tasks.md` Evidence; no separate release document |
| **Full** | several changes, any medium/high risk, migration, FATAL gate, shared package/contract, or user-visible announcement | `RELEASE-NOTES.md` (`04_TEMPLATES/RELEASE-NOTES.md`) + decision below |

### Readiness Loop
1. **Freeze the candidate:** exact commit and the list of included change ids (from `aipdk list` — every included change must be at `verifying` with all tasks checked).
2. **Collect evidence per change:** tests actually run (from Evidence), review done, gates state. A gate still `open` → NO-GO. A gate `planned` must name what resolves it *during* deployment (e.g. restore point), otherwise NO-GO.
3. **Cross-change risks:** shared migrations ordering, package consumers needing redeploy, contracts changed for other apps.
4. **Rollout and rollback plan:** order of targets, rollback per target, data-rollback limits stated honestly ("migration 0011 is additive; rollback = redeploy previous build, column stays").
5. **Decide:** GO / NO-GO / CONDITIONAL (conditions measurable, owner named, deadline).

### Mandatory Output Schema
```markdown
## Release Decision — <date / version>
- Candidate commit:
- Included changes: <id — stage — risk>
- Evidence summary: <per change: checks run → result>
- Gates: <id — state — resolution>
- Cross-change risks:
- Rollout order and rollback:
- Decision: GO | NO-GO | CONDITIONAL (<conditions, owner, deadline>)
- Decided by:
```

### Exit Criteria
GO only when every included change has real evidence, no gate is `open`, every `planned` gate has its in-deployment resolution step, and rollback is stated per target. Otherwise NO-GO or CONDITIONAL with named conditions.

### Anti-patterns
- Release checklist ticked from memory rather than from recorded evidence.
- Bundling an unverified change "because it's small".
- Rollback plan that assumes data can be rolled back when it cannot.

### Worked Example
Candidate: `fix-trip-delete-path` (medium, G2 FATAL `planned`: throwaway-trip smoke check after deploy) + `add-sharing` (medium, G3 FATAL `resolved` by security review). Evidence: 212 tests passed on `3f2a…`; both reviewed. Cross-change: none share migrations. Rollback: redeploy previous build of the trip app; no data migration. Decision: GO, with G2 resolved by the post-deploy smoke check recorded in the deployment record.
