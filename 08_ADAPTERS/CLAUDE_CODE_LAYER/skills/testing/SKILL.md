---
name: testing
description: "AIPDK ENGINEERING skill. Design and execute risk-based verification that product behavior, integrations, NFRs, and regressions meet acceptance criteria. Use when: Before release and throughout implementation."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: testing

**Family:** ENGINEERING  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/ENGINEERING/testing/SKILL.md`

## 1. Purpose
Design and execute risk-based verification that product behavior, integrations, NFRs, and regressions meet acceptance criteria.

## 2. When to Use
Before release and throughout implementation.

## 3. When NOT to Use
Do not equate test count or coverage percentage with adequate risk coverage.

## 4. Required Inputs
Requirements/acceptance criteria, architecture, code, risk model, environments, test data.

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
1. Create requirement-to-test traceability and rank scenarios by impact × likelihood × change risk.
2. Cover happy paths, boundaries, invalid input, permissions, state transitions, retries/timeouts, dependency failures, concurrency where relevant.
3. Select test levels deliberately: unit, component, contract, integration, end-to-end, exploratory, performance/security.
4. Define deterministic test data and environment assumptions; avoid production personal data unless explicitly authorized.
5. Execute tests and record reproducible failures with expected/actual evidence.
6. Assess regression surface and run targeted plus necessary broader suites.
7. Check NFRs with appropriate measurements rather than functional proxies.
8. Summarize residual risk, skipped tests, flaky tests, and release recommendation.

## 10. Decision Rules
A failing critical scenario is not waived by overall pass rate. Test gaps are explicit residual risk.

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
TEST-PLAN/RESULTS with traceability, evidence, defects, residual risk, recommendation.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Critical requirements covered; negative/security paths included; failures reproducible; residual risk visible.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for unresolved critical safety/security/data-loss tests; QUALITY for accepted non-critical residual defects.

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
security-review; release-management.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Core

### Primary / Reviewer Personas
- **Primary:** QA Engineer
- **Reviewers:** Software Engineer for automation feasibility; Security Reviewer for abuse/security cases.

### Risk-Based Test Design
Score scenarios with `Impact 1–3 × Likelihood 1–3 × Change Exposure 1–3`.
- 18–27: Critical — mandatory before release.
- 8–17: High — normally mandatory; any deferral requires rationale.
- 1–7: Standard — cover proportionally.

### Scenario Matrix
For each requirement consider: happy path, boundary, invalid input, permission/tenant, state transition, duplicate/idempotency, timeout/retry, dependency failure, concurrency, migration/backward compatibility, accessibility/performance/security where applicable.

### Mandatory Output Schema
```markdown
# Test Plan & Results
## Scope / Candidate Version
## Risk Matrix
## Requirement Traceability
| Requirement | Scenario | Risk Score | Level | Result | Evidence |
## Automated Tests
## Integration / Contract Tests
## Exploratory Scenarios
## NFR Tests
## Defects
## Skipped / Flaky / Blocked
## Residual Risk
## Recommendation: GO / NO-GO / CONDITIONAL
```

### Evidence Rules
A test result must identify actual execution evidence or be marked `NOT RUN`. Planned tests are never reported as passed.

### Exit Criteria
GO only if all Critical scenarios pass, no Fatal defect remains, mandatory High scenarios pass or are explicitly accepted under policy, and residual risk is stated.

### Worked Example
Payment retry change: include duplicate request/idempotency, timeout after provider accepted payment, retry after ambiguous response, concurrent retry, and audit consistency—not only a successful payment.

## 20. Change-Unit Addendum (v0.6.0)
Inside a change folder: derive the coverage matrix from the delta scenarios (each `WHEN/THEN` scenario → at least one automated test or a recorded reason why not). For `Spec impact: none` refactors, the base spec's scenarios are the regression suite. Record results in `tasks.md` → `## Evidence`; move `STATUS.md` to `verifying` → (after release) `shipped` only when the evidence exists.
